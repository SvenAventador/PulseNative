import React, {
    useState
} from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View
} from 'react-native';
import { useAppTheme } from '../../src/theme/ThemeContext';
import {
    exportJsonBackup,
    exportToExcel,
    pickAndImportJsonBackup,
} from '../../src/services/exportService';

function parseDateStartIso(dateStr: string): string | undefined {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());

    if (!m)
        return undefined;

    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0, 0);
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

function parseDateEndIso(dateStr: string): string | undefined {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());

    if (!m)
        return undefined;

    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59, 999);
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

export default function ExportScreen() {
    const { colors } = useAppTheme();

    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [excludeNonStandard, setExcludeNonStandard] = useState(false);
    const [busy, setBusy] = useState(false);

    const handleExcel = async () => {
        setBusy(true);
        try {
            await exportToExcel({
                fromIso: parseDateStartIso(fromDate),
                toIso: parseDateEndIso(toDate),
                excludeNonStandard,
            });
        } catch (e) {
            Alert.alert('Ошибка экспорта', e instanceof Error ? e.message : 'Не удалось создать Excel');
        } finally {
            setBusy(false);
        }
    };

    const handleJsonExport = async () => {
        setBusy(true);
        try {
            await exportJsonBackup();
        } catch (e) {
            Alert.alert('Ошибка бэкапа', e instanceof Error ? e.message : 'Не удалось сохранить JSON');
        } finally {
            setBusy(false);
        }
    };

    const handleJsonImport = async () => {
        setBusy(true);
        try {
            const count = await pickAndImportJsonBackup();
            Alert.alert('Готово', `Импортировано записей: ${count}`);
        } catch (e) {
            Alert.alert('Ошибка импорта', e instanceof Error ? e.message : 'Проверь файл JSON');
        } finally {
            setBusy(false);
        }
    };

    return (
        <ScrollView
            style={[styles.screen, { backgroundColor: colors.bg }]}
            contentContainerStyle={styles.content}
        >
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>Excel (.xlsx) по датам</Text>
                <Text style={[styles.muted, { color: colors.muted }]}>
                    Листы: «Записи», «Утро-Вечер», «Сводка». Если даты не указывать — выгрузится вся история.
                </Text>

                <View style={styles.row}>
                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.muted }]}>С даты</Text>
                        <TextInput
                            value={fromDate}
                            onChangeText={setFromDate}
                            placeholder="2026-12-01"
                            placeholderTextColor={colors.muted}
                            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.cardAlt }]}
                        />
                    </View>
                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.muted }]}>По дату</Text>
                        <TextInput
                            value={toDate}
                            onChangeText={setToDate}
                            placeholder="2026-12-31"
                            placeholderTextColor={colors.muted}
                            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.cardAlt }]}
                        />
                    </View>
                </View>

                <View style={styles.switchRow}>
                    <Text style={[styles.body, { color: colors.text, flex: 1 }]}>
                        Исключать нестандартные замеры
                    </Text>
                    <Switch value={excludeNonStandard} onValueChange={setExcludeNonStandard} />
                </View>

                <Pressable
                    disabled={busy}
                    onPress={handleExcel}
                    style={[styles.btn, { backgroundColor: colors.accent, opacity: busy ? 0.7 : 1 }]}
                >
                    <Text style={styles.btnText}>Выгрузить в Excel (.xlsx)</Text>
                </Pressable>
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>Локальный бэкап (JSON)</Text>
                <Pressable
                    disabled={busy}
                    onPress={handleJsonExport}
                    style={[styles.btn, { backgroundColor: colors.normal, opacity: busy ? 0.7 : 1 }]}
                >
                    <Text style={styles.btnText}>Экспортировать JSON</Text>
                </Pressable>

                <Pressable
                    disabled={busy}
                    onPress={handleJsonImport}
                    style={[styles.outlineBtn, { borderColor: colors.border, backgroundColor: colors.cardAlt }]}
                >
                    <Text style={[styles.outlineText, { color: colors.text }]}>Восстановить из JSON</Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1
    },
    content: {
        padding: 16,
        gap: 14,
        paddingBottom: 36
    },
    card: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
        gap: 12
    },
    title: {
        fontSize: 17,
        fontWeight: '700'
    },
    muted: {
        fontSize: 13,
        lineHeight: 18
    },
    body: {
        fontSize: 14
    },
    row: {
        flexDirection: 'row',
        gap: 8
    },
    field: {
        flex: 1,
        gap: 4
    },
    label: {
        fontSize: 12,
        fontWeight: '600'
    },
    input: {
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 9,
        fontSize: 14
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12
    },
    btn: {
        borderRadius: 12,
        paddingVertical: 13,
        alignItems: 'center'
    },
    btnText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700'
    },
    outlineBtn: {
        borderWidth: 1,
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center'
    },
    outlineText: {
        fontSize: 14,
        fontWeight: '700'
    },
});