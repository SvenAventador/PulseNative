import React, {
    useCallback,
    useEffect,
    useMemo,
    useState
} from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAppTheme } from '../../src/theme/ThemeContext';
import {
    getMorningVsEveningAverages,
    searchReadings
} from '../../src/db/readingsRepo';
import type { Reading } from '../../src/db/schema';
import type { PeriodAverage } from '../../src/types/reading';
import { WELLBEING_OPTIONS } from '../../src/types/wellbeing';

type PeriodDays = 7 | 30 | 90;

export default function StatsScreen() {
    const { colors } = useAppTheme();

    const [days, setDays] = useState<PeriodDays>(30);
    const [excludeNonStandard, setExcludeNonStandard] = useState(true);
    const [items, setItems] = useState<Reading[]>([]);
    const [periods, setPeriods] = useState<{
        morning: PeriodAverage;
        evening: PeriodAverage;
    } | null>(null);

    const loadStats = useCallback(async () => {
        const fromDate = new Date();
        fromDate.setDate(fromDate.getDate() - days);
        const fromIso = fromDate.toISOString();

        const [rows, avgs] = await Promise.all([
            searchReadings({ fromIso, excludeNonStandard, sortOrder: 'asc' }),
            getMorningVsEveningAverages(fromIso, undefined, excludeNonStandard),
        ]);

        setItems(rows);
        setPeriods({ morning: avgs.morning, evening: avgs.evening });
    }, [days, excludeNonStandard]);

    useEffect(() => {
        void loadStats();
    }, [loadStats]);

    useFocusEffect(
        useCallback(() => {
            void loadStats();
        }, [loadStats])
    );

    const summary = useMemo(() => {
        if (!items.length)
            return { avgSys: null, avgDia: null, avgPulse: null, count: 0 };

        const avg = (nums: number[]) =>
            Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;

        const pulses = items.map((r) => r.pulse).filter((v): v is number => v !== null);

        return {
            avgSys: avg(items.map((r) => r.systolic)),
            avgDia: avg(items.map((r) => r.diastolic)),
            avgPulse: pulses.length ? avg(pulses) : null,
            count: items.length,
        };
    }, [items]);

    const moodCounts = useMemo(() => {
        const map = new Map<number, number>();

        for (const opt of WELLBEING_OPTIONS)
            map.set(opt.level, 0);

        for (const r of items)
            map.set(r.wellbeing, (map.get(r.wellbeing) ?? 0) + 1);

        const maxVal = Math.max(1, ...map.values());

        return WELLBEING_OPTIONS.map((opt) => ({
            ...opt,
            count: map.get(opt.level) ?? 0,
            ratio: (map.get(opt.level) ?? 0) / maxVal,
        }));
    }, [items]);

    const recentBars = useMemo(() => {
        const slice = items.slice(-10);
        const maxSys = Math.max(150, ...slice.map((r) => r.systolic));

        return slice.map((r) => ({
            id: r.id,
            label: new Date(r.recordedAt).toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
            }),
            systolic: r.systolic,
            diastolic: r.diastolic,
            sysHeightPct: Math.min(100, Math.round((r.systolic / maxSys) * 100)),
            diaHeightPct: Math.min(100, Math.round((r.diastolic / maxSys) * 100)),
        }));
    }, [items]);

    return (
        <ScrollView
            style={[styles.screen, { backgroundColor: colors.bg }]}
            contentContainerStyle={styles.content}
        >
            <View style={styles.row}>
                {([7, 30, 90] as PeriodDays[]).map((d) => {
                    const active = days === d;
                    return (
                        <Pressable
                            key={d}
                            onPress={() => setDays(d)}
                            style={[
                                styles.periodBtn,
                                {
                                    backgroundColor: active ? colors.accent : colors.card,
                                    borderColor: active ? colors.accent : colors.border,
                                },
                            ]}
                        >
                            <Text style={{ color: active ? '#FFFFFF' : colors.text, fontWeight: '700' }}>
                                {d} дн.
                            </Text>
                        </Pressable>
                    );
                })}
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.switchRow}>
                    <Text style={[styles.bodyText, { color: colors.text, flex: 1 }]}>
                        Исключать нестандартные замеры
                    </Text>
                    <Switch value={excludeNonStandard} onValueChange={setExcludeNonStandard} />
                </View>
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>Общая сводка ({summary.count})</Text>
                <Text style={[styles.bigNum, { color: colors.accent }]}>
                    {summary.avgSys !== null && summary.avgDia !== null
                        ? `${summary.avgSys} / ${summary.avgDia}`
                        : '— / —'}
                </Text>
                <Text style={[styles.mutedText, { color: colors.muted }]}>
                    Средний пульс: {summary.avgPulse !== null ? `${summary.avgPulse} уд/мин` : '—'}
                </Text>
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>Утро vs Вечер</Text>
                <View style={styles.row}>
                    <View style={[styles.halfBox, { backgroundColor: colors.cardAlt, borderColor: colors.border }]}>
                        <Text style={[styles.mutedText, { color: colors.muted }]}>Утро (05–11)</Text>
                        <Text style={[styles.halfNum, { color: colors.text }]}>
                            {periods?.morning.avgSystolic !== null && periods?.morning.avgDiastolic !== null
                                ? `${periods?.morning.avgSystolic}/${periods?.morning.avgDiastolic}`
                                : '—'}
                        </Text>
                        <Text style={[styles.smallMuted, { color: colors.muted }]}>
                            замеров: {periods?.morning.count ?? 0}
                        </Text>
                    </View>

                    <View style={[styles.halfBox, { backgroundColor: colors.cardAlt, borderColor: colors.border }]}>
                        <Text style={[styles.mutedText, { color: colors.muted }]}>Вечер (17–23)</Text>
                        <Text style={[styles.halfNum, { color: colors.text }]}>
                            {periods?.evening.avgSystolic !== null && periods?.evening.avgDiastolic !== null
                                ? `${periods?.evening.avgSystolic}/${periods?.evening.avgDiastolic}`
                                : '—'}
                        </Text>
                        <Text style={[styles.smallMuted, { color: colors.muted }]}>
                            замеров: {periods?.evening.count ?? 0}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>
                    Последние замеры (верхнее / нижнее)
                </Text>
                {recentBars.length === 0 ? (
                    <Text style={[styles.mutedText, { color: colors.muted }]}>
                        Пока недостаточно данных для графика.
                    </Text>
                ) : (
                    <View style={styles.barsRow}>
                        {recentBars.map((b) => (
                            <View key={b.id} style={styles.barCol}>
                                <View style={styles.barTrack}>
                                    <View
                                        style={[
                                            styles.barFill,
                                            {
                                                height: `${b.sysHeightPct}%`,
                                                backgroundColor: colors.accent,
                                            },
                                        ]}
                                    />
                                </View>
                                <Text style={[styles.barVal, { color: colors.text }]}>{b.systolic}</Text>
                                <Text style={[styles.smallMuted, { color: colors.muted }]}>{b.label}</Text>
                            </View>
                        ))}
                    </View>
                )}
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>Состояние по смайликам</Text>
                {moodCounts.map((m) => (
                    <View key={m.level} style={styles.moodRow}>
                        <Text style={styles.moodEmoji}>{m.emoji}</Text>
                        <View style={[styles.moodTrack, { backgroundColor: colors.cardAlt }]}>
                            <View
                                style={[
                                    styles.moodFill,
                                    {
                                        width: `${Math.round(m.ratio * 100)}%`,
                                        backgroundColor: colors.normal,
                                    },
                                ]}
                            />
                        </View>
                        <Text style={[styles.moodCount, { color: colors.muted }]}>{m.count}</Text>
                    </View>
                ))}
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
    row: {
        flexDirection: 'row',
        gap: 10
    },
    periodBtn: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 12,
        paddingVertical: 10,
        alignItems: 'center',
    },
    card: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
        gap: 10
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12
    },
    bodyText: {
        fontSize: 14
    },
    title: {
        fontSize: 16,
        fontWeight: '700'
    },
    bigNum: {
        fontSize: 30,
        fontWeight: '800'
    },
    mutedText: {
        fontSize: 13
    },
    smallMuted: {
        fontSize: 11
    },
    halfBox: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        gap: 4
    },
    halfNum: {
        fontSize: 20,
        fontWeight: '800'
    },
    barsRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 6,
        height: 150,
        paddingTop: 12
    },
    barCol: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
        height: '100%',
        justifyContent: 'flex-end'
    },
    barTrack: {
        width: '75%',
        height: 105,
        justifyContent: 'flex-end'
    },
    barFill: {
        width: '100%',
        borderRadius: 6
    },
    barVal: {
        fontSize: 10,
        fontWeight: '700'
    },
    moodRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    moodEmoji: {
        fontSize: 18,
        width: 26
    },
    moodTrack: {
        flex: 1,
        height: 12,
        borderRadius: 999,
        overflow: 'hidden'
    },
    moodFill: {
        height: '100%',
        borderRadius: 999
    },
    moodCount: {
        width: 26,
        textAlign: 'right',
        fontSize: 12,
        fontWeight: '600'
    },
});