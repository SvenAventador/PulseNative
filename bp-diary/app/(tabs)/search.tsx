import React, { useCallback, useState } from 'react';
import {
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import DateTimePicker, {
    type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../src/theme/ThemeContext';
import {
    searchReadings,
    type BpReading,
} from '../../src/db/readingsRepo';
import { ReadingCard } from '../../src/components/ReadingCard';
import { WellbeingPicker } from '../../src/components/WellbeingPicker';
import { formatDateTimeRu } from '../../src/utils/date';

type ReadingFilterArg = NonNullable<Parameters<typeof searchReadings>[0]>;
type WellbeingFilterValue = ReadingFilterArg['wellbeing'];

function toStartOfDayIso(date: Date | null): string | undefined {
    if (!date) return undefined;
    const d = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        0,
        0,
        0,
        0,
    );
    return d.toISOString();
}

function toEndOfDayIso(date: Date | null): string | undefined {
    if (!date) return undefined;
    const d = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        23,
        59,
        59,
        999,
    );
    return d.toISOString();
}

function formatDateRu(date: Date | null): string {
    if (!date) return 'Выбрать';
    return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

function toDayKey(iso: string): string {
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

export default function SearchScreen() {
    const { colors } = useAppTheme();

    const [fromDate, setFromDate] = useState<Date | null>(null);
    const [toDate, setToDate] = useState<Date | null>(null);
    const [activePicker, setActivePicker] = useState<'from' | 'to' | null>(null);

    const [minTemp, setMinTemp] = useState('');
    const [maxTemp, setMaxTemp] = useState('');
    const [wellbeing, setWellbeing] = useState<WellbeingFilterValue>(undefined);
    const [queryText, setQueryText] = useState('');
    const [excludeNonStandard, setExcludeNonStandard] = useState(false);

    const [results, setResults] = useState<BpReading[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedDay, setSelectedDay] = useState<string | null>(null);

    const runSearch = useCallback(async () => {
        setLoading(true);
        try {
            const filters: ReadingFilterArg = {
                fromIso: toStartOfDayIso(fromDate),
                toIso: toEndOfDayIso(toDate),
                minTemp: minTemp.trim() ? Number(minTemp.replace(',', '.')) : undefined,
                maxTemp: maxTemp.trim() ? Number(maxTemp.replace(',', '.')) : undefined,
                wellbeing,
                queryText: queryText.trim() || undefined,
                excludeNonStandard,
            };
            const rows = await searchReadings(filters);
            setResults(rows);
            setSelectedDay((prev) => {
                if (!rows.length) return null;
                if (prev && rows.some((r) => toDayKey(r.recordedAt) === prev)) {
                    return prev;
                }
                return toDayKey(rows[0].recordedAt);
            });
        } finally {
            setLoading(false);
        }
    }, [fromDate, toDate, minTemp, maxTemp, wellbeing, queryText, excludeNonStandard]);

    useFocusEffect(
        useCallback(() => {
            void runSearch();
        }, [runSearch]),
    );

    const handleDateChange = (event: DateTimePickerEvent, selected?: Date) => {
        const current = activePicker;
        if (Platform.OS === 'android') {
            setActivePicker(null);
        }
        if (event.type === 'dismissed' || !selected) return;

        if (current === 'from') {
            setFromDate(selected);
        } else if (current === 'to') {
            setToDate(selected);
        }
    };

    const applyLastDays = (days: number | null) => {
        setActivePicker(null);
        if (days === null) {
            setFromDate(null);
            setToDate(null);
            return;
        }
        const end = new Date();
        const start = new Date();
        start.setDate(end.getDate() - days);
        setFromDate(start);
        setToDate(end);
    };

    const resetFilters = () => {
        setActivePicker(null);
        setFromDate(null);
        setToDate(null);
        setMinTemp('');
        setMaxTemp('');
        setWellbeing(undefined);
        setQueryText('');
        setExcludeNonStandard(false);
    };

    const dayGroups = results.reduce<Record<string, BpReading[]>>((acc, item) => {
        const key = toDayKey(item.recordedAt);
        if (!acc[key]) acc[key] = [];
        acc[key].push(item);
        return acc;
    }, {});

    const dayKeys = Object.keys(dayGroups).sort((a, b) => (a < b ? 1 : -1));
    const dayReadings = selectedDay ? dayGroups[selectedDay] ?? [] : [];

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.bg }]}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
        >
            <View
                style={[
                    styles.card,
                    { backgroundColor: colors.card, borderColor: colors.border },
                ]}
            >
                <Text style={[styles.title, { color: colors.text }]}>Фильтры</Text>

                <View style={styles.row}>
                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.muted }]}>Дата с</Text>
                        <Pressable
                            onPress={() =>
                                setActivePicker((prev) => (prev === 'from' ? null : 'from'))
                            }
                            style={[
                                styles.dateBtn,
                                {
                                    borderColor:
                                        activePicker === 'from' ? colors.accent : colors.border,
                                    backgroundColor: colors.cardAlt,
                                },
                            ]}
                        >
                            <Ionicons
                                name="calendar-outline"
                                size={16}
                                color={colors.accent}
                            />
                            <Text style={[styles.dateBtnText, { color: colors.text }]}>
                                {formatDateRu(fromDate)}
                            </Text>
                        </Pressable>
                    </View>

                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.muted }]}>Дата по</Text>
                        <Pressable
                            onPress={() =>
                                setActivePicker((prev) => (prev === 'to' ? null : 'to'))
                            }
                            style={[
                                styles.dateBtn,
                                {
                                    borderColor:
                                        activePicker === 'to' ? colors.accent : colors.border,
                                    backgroundColor: colors.cardAlt,
                                },
                            ]}
                        >
                            <Ionicons
                                name="calendar-outline"
                                size={16}
                                color={colors.accent}
                            />
                            <Text style={[styles.dateBtnText, { color: colors.text }]}>
                                {formatDateRu(toDate)}
                            </Text>
                        </Pressable>
                    </View>
                </View>

                {activePicker !== null ? (
                    <View
                        style={[
                            styles.pickerBox,
                            { backgroundColor: colors.cardAlt, borderColor: colors.border },
                        ]}
                    >
                        <DateTimePicker
                            value={
                                activePicker === 'from'
                                    ? (fromDate ?? toDate ?? new Date())
                                    : (toDate ?? fromDate ?? new Date())
                            }
                            mode="date"
                            display={Platform.OS === 'ios' ? 'inline' : 'default'}
                            locale="ru-RU"
                            onChange={handleDateChange}
                        />
                        <View style={styles.pickerActions}>
                            <Pressable
                                onPress={() => {
                                    if (activePicker === 'from') setFromDate(null);
                                    else setToDate(null);
                                    setActivePicker(null);
                                }}
                            >
                                <Text style={{ color: colors.muted, fontWeight: '600' }}>
                                    Очистить
                                </Text>
                            </Pressable>
                            <Pressable onPress={() => setActivePicker(null)}>
                                <Text style={{ color: colors.accent, fontWeight: '700' }}>
                                    Готово
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                ) : null}

                <View style={styles.chipsRow}>
                    {[
                        { label: '7 дней', days: 7 },
                        { label: '30 дней', days: 30 },
                        { label: '90 дней', days: 90 },
                        { label: 'Всё время', days: null },
                    ].map((preset) => (
                        <Pressable
                            key={preset.label}
                            onPress={() => applyLastDays(preset.days)}
                            style={[
                                styles.chip,
                                { borderColor: colors.border, backgroundColor: colors.cardAlt },
                            ]}
                        >
                            <Text style={[styles.chipText, { color: colors.text }]}>
                                {preset.label}
                            </Text>
                        </Pressable>
                    ))}
                </View>

                <View style={styles.row}>
                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.muted }]}>
                            Температура от
                        </Text>
                        <TextInput
                            value={minTemp}
                            onChangeText={setMinTemp}
                            placeholder="36.0"
                            placeholderTextColor={colors.muted}
                            keyboardType="decimal-pad"
                            style={[
                                styles.input,
                                { borderColor: colors.border, color: colors.text },
                            ]}
                        />
                    </View>
                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.muted }]}>
                            Температура до
                        </Text>
                        <TextInput
                            value={maxTemp}
                            onChangeText={setMaxTemp}
                            placeholder="37.5"
                            placeholderTextColor={colors.muted}
                            keyboardType="decimal-pad"
                            style={[
                                styles.input,
                                { borderColor: colors.border, color: colors.text },
                            ]}
                        />
                    </View>
                </View>

                <WellbeingPicker
                    value={wellbeing}
                    onChange={(val) => setWellbeing(val as WellbeingFilterValue)}
                    allowClear
                    label="Самочувствие (фильтр)"
                />

                <View style={styles.field}>
                    <Text style={[styles.label, { color: colors.muted }]}>
                        Препараты или заметки
                    </Text>
                    <TextInput
                        value={queryText}
                        onChangeText={setQueryText}
                        placeholder="Например: капотен, кофе, стресс"
                        placeholderTextColor={colors.muted}
                        style={[
                            styles.input,
                            { borderColor: colors.border, color: colors.text },
                        ]}
                    />
                </View>

                <Pressable
                    onPress={() => setExcludeNonStandard((v) => !v)}
                    style={[
                        styles.toggleRow,
                        { borderColor: colors.border, backgroundColor: colors.cardAlt },
                    ]}
                >
                    <Text style={[styles.toggleText, { color: colors.text }]}>
                        Исключить нестандартные замеры
                    </Text>
                    <Text
                        style={{
                            color: excludeNonStandard ? colors.accent : colors.muted,
                            fontWeight: '700',
                        }}
                    >
                        {excludeNonStandard ? 'ДА' : 'НЕТ'}
                    </Text>
                </Pressable>

                <View style={styles.actionsRow}>
                    <Pressable
                        onPress={() => {
                            void runSearch();
                        }}
                        style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
                    >
                        <Text style={styles.primaryBtnText}>
                            {loading ? 'Поиск...' : 'Найти'}
                        </Text>
                    </Pressable>
                    <Pressable
                        onPress={resetFilters}
                        style={[styles.secondaryBtn, { borderColor: colors.border }]}
                    >
                        <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
                            Сброс
                        </Text>
                    </Pressable>
                </View>
            </View>

            <View
                style={[
                    styles.card,
                    { backgroundColor: colors.card, borderColor: colors.border },
                ]}
            >
                <Text style={[styles.title, { color: colors.text }]}>
                    Дни с записями ({dayKeys.length})
                </Text>
                {dayKeys.length === 0 ? (
                    <Text style={{ color: colors.muted }}>
                        По выбранным фильтрам записей нет.
                    </Text>
                ) : (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View style={styles.chipsRow}>
                            {dayKeys.map((day) => {
                                const active = day === selectedDay;
                                return (
                                    <Pressable
                                        key={day}
                                        onPress={() => setSelectedDay(day)}
                                        style={[
                                            styles.chip,
                                            {
                                                borderColor: active ? colors.accent : colors.border,
                                                backgroundColor: active ? colors.accent : colors.cardAlt,
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.chipText,
                                                { color: active ? '#FFFFFF' : colors.text },
                                            ]}
                                        >
                                            {day} ({dayGroups[day].length})
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </ScrollView>
                )}

                {selectedDay ? (
                    <View style={styles.dayList}>
                        <Text style={[styles.subtitle, { color: colors.muted }]}>
                            Записи за {selectedDay}
                        </Text>
                        {dayReadings.map((item) => (
                            <ReadingCard key={item.id} item={item} />
                        ))}
                    </View>
                ) : null}
            </View>

            <View
                style={[
                    styles.card,
                    { backgroundColor: colors.card, borderColor: colors.border },
                ]}
            >
                <Text style={[styles.title, { color: colors.text }]}>
                    Все совпадения ({results.length})
                </Text>
                {results.map((item) => (
                    <View key={item.id} style={styles.matchItem}>
                        <Text style={[styles.matchMeta, { color: colors.muted }]}>
                            {formatDateTimeRu(item.recordedAt)}
                        </Text>
                        <ReadingCard item={item} />
                    </View>
                ))}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    content: {
        padding: 16,
        gap: 14,
        paddingBottom: 32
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
    subtitle: {
        fontSize: 13,
        fontWeight: '600'
    },
    row: {
        flexDirection: 'row',
        gap: 10
    },
    field: {
        flex: 1,
        gap: 6
    },
    label: {
        fontSize: 12,
        fontWeight: '600'
    },
    dateBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    dateBtnText: {
        fontSize: 14,
        fontWeight: '600'
    },
    pickerBox: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 8,
        gap: 6
    },
    pickerActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
        paddingBottom: 4,
    },
    input: {
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 9,
        fontSize: 14,
    },
    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },
    chip: {
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    chipText: {
        fontSize: 12,
        fontWeight: '600'
    },
    toggleRow: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    toggleText: {
        fontSize: 14,
        fontWeight: '600'
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 10
    },
    primaryBtn: {
        flex: 1,
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
    },
    primaryBtnText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 15
    },
    secondaryBtn: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondaryBtnText: {
        fontWeight: '600',
        fontSize: 14
    },
    dayList: {
        gap: 10,
        marginTop: 4
    },
    matchItem: {
        gap: 4
    },
    matchMeta: {
        fontSize: 12
    },
});