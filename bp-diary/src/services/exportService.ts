import {
    File,
    Paths
} from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import XLSX from 'xlsx';
import {
    exportReadingsToJson,
    getMorningVsEveningAverages,
    importReadingsFromJson,
    searchReadings,
} from '../db/readingsRepo';
import { WELLBEING_OPTIONS } from '../types/wellbeing';

function base64ToUint8Array(base64: string): Uint8Array {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i += 1)
        bytes[i] = binary.charCodeAt(i);

    return bytes;
}

export async function exportToExcel(options: {
    fromIso?: string;
    toIso?: string;
    excludeNonStandard?: boolean;
}): Promise<string> {
    const rows = await searchReadings({
        fromIso: options.fromIso,
        toIso: options.toIso,
        excludeNonStandard: options.excludeNonStandard,
        sortOrder: 'asc',
    });

    const periodAvgs = await getMorningVsEveningAverages(
        options.fromIso,
        options.toIso,
        options.excludeNonStandard ?? false
    );

    const recordsSheetData = rows.map((r) => {
        const mood = WELLBEING_OPTIONS.find((w) => w.level === r.wellbeing);
        return {
            ID: r.id,
            'Дата и время': new Date(r.recordedAt).toLocaleString('ru-RU'),
            'Верхнее (САД)': r.systolic,
            'Нижнее (ДАД)': r.diastolic,
            'Пульс': r.pulse ?? '',
            'Температура (°C)': r.temperature ?? '',
            'Состояние': mood ? `${mood.emoji} ${mood.label}` : String(r.wellbeing),
            'Препараты': r.medications,
            'Примечание': r.note,
            'Нестандартный': r.isNonStandard ? 'Да' : 'Нет',
        };
    });

    const periodSheetData = [
        {
            Период: 'Утро (05–11)',
            Замеров: periodAvgs.morning.count,
            'Среднее САД': periodAvgs.morning.avgSystolic ?? '',
            'Среднее ДАД': periodAvgs.morning.avgDiastolic ?? '',
            'Средний пульс': periodAvgs.morning.avgPulse ?? '',
            'Средняя темп.': periodAvgs.morning.avgTemperature ?? '',
        },
        {
            Период: 'Вечер (17–23)',
            Замеров: periodAvgs.evening.count,
            'Среднее САД': periodAvgs.evening.avgSystolic ?? '',
            'Среднее ДАД': periodAvgs.evening.avgDiastolic ?? '',
            'Средний пульс': periodAvgs.evening.avgPulse ?? '',
            'Средняя темп.': periodAvgs.evening.avgTemperature ?? '',
        },
        {
            Период: 'Прочее',
            Замеров: periodAvgs.other.count,
            'Среднее САД': periodAvgs.other.avgSystolic ?? '',
            'Среднее ДАД': periodAvgs.other.avgDiastolic ?? '',
            'Средний пульс': periodAvgs.other.avgPulse ?? '',
            'Средняя темп.': periodAvgs.other.avgTemperature ?? '',
        },
    ];

    const avg = (nums: number[]) =>
        nums.length
            ? Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10
            : '';

    const nonStandardCount = rows.filter((r) => r.isNonStandard).length;
    const summarySheetData = [
        { Показатель: 'Всего записей', Значение: rows.length },
        { Показатель: 'Нестандартных замеров', Значение: nonStandardCount },
        { Показатель: 'Среднее САД', Значение: avg(rows.map((r) => r.systolic)) },
        { Показатель: 'Среднее ДАД', Значение: avg(rows.map((r) => r.diastolic)) },
        {
            Показатель: 'Средний пульс',
            Значение: avg(rows.map((r) => r.pulse).filter((v): v is number => v !== null)),
        },
        {
            Показатель: 'Средняя температура (°C)',
            Значение: avg(
                rows.map((r) => r.temperature).filter((v): v is number => v !== null)
            ),
        },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(recordsSheetData.length ? recordsSheetData : [{}]),
        'Записи'
    );
    XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(periodSheetData),
        'Утро-Вечер'
    );
    XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(summarySheetData),
        'Сводка'
    );

    const base64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    const dateStamp = new Date().toISOString().slice(0, 10);
    const file = new File(Paths.cache, `bp-diary-${dateStamp}.xlsx`);

    file.create({ overwrite: true });

    await file.write(base64ToUint8Array(base64));

    if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            dialogTitle: 'Экспорт дневника давления',
        });
    }

    return file.uri;
}

export async function exportJsonBackup(): Promise<string> {
    const jsonText = await exportReadingsToJson();
    const dateStamp = new Date().toISOString().slice(0, 10);
    const file = new File(Paths.cache, `bp-backup-${dateStamp}.json`);

    file.create({ overwrite: true });

    await file.write(jsonText);

    if (await Sharing.isAvailableAsync())
        await Sharing.shareAsync(file.uri, {
            mimeType: 'application/json',
            dialogTitle: 'Резервная копия JSON',
        });

    return file.uri;
}

export async function pickAndImportJsonBackup(): Promise<number> {
    const picked = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
    });

    if (picked.canceled ||
        !picked.assets.length)
        return 0;

    const pickedFile = new File(picked.assets[0].uri);
    const content = await pickedFile.text();

    return importReadingsFromJson(content);
}