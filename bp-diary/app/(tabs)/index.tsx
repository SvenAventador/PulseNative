import React, {
    useCallback,
    useEffect,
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
    View,
} from 'react-native';
import { useAppTheme } from '../../src/theme/ThemeContext';
import {
    addReading,
    deleteReading,
    getLastReading,
    searchReadings,
} from '../../src/db/readingsRepo';
import type { Reading } from '../../src/db/schema';
import type {
    SortOrder,
    WellbeingLevel
} from '../../src/types/reading';
import {
    classifyBloodPressure,
    WELLBEING_OPTIONS
} from '../../src/types/wellbeing';
import { WellbeingSelector } from '../../src/components/WellbeingSelector';

function formatDateTime(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function toWellbeingLevel(value: number): WellbeingLevel {
    if (value === 1 || value === 2 || value === 3 || value === 4 || value === 5)
        return value;

    return 3;
}


export default function TodayScreen() {
    const { colors, mode, setMode } = useAppTheme();

    const [systolic, setSystolic] = useState('120');
    const [diastolic, setDiastolic] = useState('80');
    const [pulse, setPulse] = useState('70');
    const [temperature, setTemperature] = useState('36.6');
    const [wellbeing, setWellbeing] = useState<WellbeingLevel>(4);
    const [medications, setMedications] = useState('');
    const [note, setNote] = useState('');
    const [isNonStandard, setIsNonStandard] = useState(false);

    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
    const [items, setItems] = useState<Reading[]>([]);
    const [saving, setSaving] = useState(false);

    const loadItems = useCallback(async () => {
        const rows = await searchReadings({ sortOrder });
        setItems(rows);
    }, [sortOrder]);

    useEffect(() => {
        void loadItems();
    }, [loadItems]);

    const handleCopyLast = async () => {
        const last = await getLastReading();

        if (!last) {
            Alert.alert('Пока пусто', 'Предыдущих замеров ещё нет.');
            return;
        }

        setSystolic(String(last.systolic));
        setDiastolic(String(last.diastolic));
        setPulse(last.pulse !== null ? String(last.pulse) : '');
        setTemperature(last.temperature !== null ? String(last.temperature) : '');
        setWellbeing(toWellbeingLevel(last.wellbeing));
        setMedications(last.medications);
        setNote(last.note);
        setIsNonStandard(last.isNonStandard);
    };

    const handleSave = async () => {
        const sys = Number(systolic);
        const dia = Number(diastolic);

        if (!Number.isFinite(sys) || sys < 50 || sys > 300 || !Number.isFinite(dia) || dia < 30 || dia > 200) {
            Alert.alert('Проверь цифры', 'Укажи реалистичное давление (например, 120 и 80).');
            return;
        }

        const parsedPulse = pulse.trim() ? Number(pulse.replace(',', '.')) : null;
        const parsedTemp = temperature.trim() ? Number(temperature.replace(',', '.')) : null;

        setSaving(true);

        try {
            await addReading({
                recordedAt: new Date().toISOString(),
                systolic: Math.round(sys),
                diastolic: Math.round(dia),
                pulse: parsedPulse && Number.isFinite(parsedPulse) ? Math.round(parsedPulse) : null,
                temperature: parsedTemp && Number.isFinite(parsedTemp) ? parsedTemp : null,
                wellbeing,
                medications: medications.trim(),
                note: note.trim(),
                isNonStandard,
            });

            setNote('');
            await loadItems();
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (id: number) => {
        Alert.alert('Удалить замер?', 'Запись исчезнет из локальной базы.', [
            { text: 'Отмена', style: 'cancel' },
            {
                text: 'Удалить',
                style: 'destructive',
                onPress: async () => {
                    await deleteReading(id);
                    await loadItems();
                },
            },
        ]);
    };

    const cycleTheme = () => {
        const next = mode === 'system' ? 'light' : mode === 'light' ? 'dark' : 'system';
        setMode(next);
    };

    return (
        <ScrollView
            style={[styles.screen, { backgroundColor: colors.bg }]}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
        >
            <View style={styles.topBar}>
                <Pressable
                    onPress={cycleTheme}
                    style={[styles.chip, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                    <Text style={[styles.chipText, { color: colors.text }]}>
                        Тема: {mode === 'system' ? 'Авто' : mode === 'light' ? 'Светлая' : 'Тёмная'}
                    </Text>
                </Pressable>

                <Pressable
                    onPress={handleCopyLast}
                    style={[styles.chip, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                    <Text style={[styles.chipText, { color: colors.accent }]}>Как в прошлый раз</Text>
                </Pressable>
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Новый замер</Text>

                <View style={styles.row3}>
                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.muted }]}>Верхнее</Text>
                        <TextInput
                            value={systolic}
                            onChangeText={setSystolic}
                            keyboardType="number-pad"
                            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.cardAlt }]}
                        />
                    </View>
                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.muted }]}>Нижнее</Text>
                        <TextInput
                            value={diastolic}
                            onChangeText={setDiastolic}
                            keyboardType="number-pad"
                            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.cardAlt }]}
                        />
                    </View>
                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.muted }]}>Пульс</Text>
                        <TextInput
                            value={pulse}
                            onChangeText={setPulse}
                            keyboardType="number-pad"
                            placeholder="70"
                            placeholderTextColor={colors.muted}
                            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.cardAlt }]}
                        />
                    </View>
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: colors.muted }]}>Температура (°C)</Text>
                    <TextInput
                        value={temperature}
                        onChangeText={setTemperature}
                        keyboardType="decimal-pad"
                        placeholder="36.6"
                        placeholderTextColor={colors.muted}
                        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.cardAlt }]}
                    />
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: colors.muted }]}>Состояние</Text>
                    <WellbeingSelector value={wellbeing} onChange={setWellbeing} />
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: colors.muted }]}>Что выпил / препараты</Text>
                    <TextInput
                        value={medications}
                        onChangeText={setMedications}
                        placeholder="Например: таблетка по схеме"
                        placeholderTextColor={colors.muted}
                        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.cardAlt }]}
                    />
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: colors.muted }]}>Примечание</Text>
                    <TextInput
                        value={note}
                        onChangeText={setNote}
                        placeholder="Самочувствие, сон, стресс..."
                        placeholderTextColor={colors.muted}
                        multiline
                        style={[styles.input, styles.multiline, { color: colors.text, borderColor: colors.border, backgroundColor: colors.cardAlt }]}
                    />
                </View>

                <View style={styles.switchRow}>
                    <Text style={[styles.switchLabel, { color: colors.text }]}>
                        Нестандартный замер (кофе, тренировка)
                    </Text>
                    <Switch value={isNonStandard} onValueChange={setIsNonStandard} />
                </View>

                <Pressable
                    onPress={handleSave}
                    disabled={saving}
                    style={[styles.saveBtn, { backgroundColor: colors.accent, opacity: saving ? 0.7 : 1 }]}
                >
                    <Text style={styles.saveBtnText}>{saving ? 'Сохраняем...' : 'Сохранить замер'}</Text>
                </Pressable>
            </View>

            <View style={styles.listHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Записи ({items.length})</Text>
                <Pressable
                    onPress={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
                    style={[styles.chip, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                    <Text style={[styles.chipText, { color: colors.text }]}>
                        {sortOrder === 'desc' ? 'Сначала новые' : 'Сначала старые'}
                    </Text>
                </Pressable>
            </View>

            {items.map((item) => {
                const category = classifyBloodPressure(item.systolic, item.diastolic);
                const badgeColor =
                    category === 'high'
                        ? colors.high
                        : category === 'elevated'
                            ? colors.elevated
                            : category === 'low'
                                ? colors.low
                                : colors.normal;
                const mood = WELLBEING_OPTIONS.find((w) => w.level === item.wellbeing);

                return (
                    <View
                        key={item.id}
                        style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
                    >
                        <View style={styles.itemTop}>
                            <Text style={[styles.bpText, { color: badgeColor }]}>
                                {item.systolic}/{item.diastolic}
                            </Text>
                            <Text style={[styles.metaText, { color: colors.muted }]}>
                                {formatDateTime(item.recordedAt)}
                            </Text>
                        </View>

                        <Text style={[styles.metaText, { color: colors.text }]}>
                            {mood?.emoji ?? '😐'} {mood?.label ?? ''}
                            {item.pulse !== null ? `  •  пульс ${item.pulse}` : ''}
                            {item.temperature !== null ? `  •  ${item.temperature}°C` : ''}
                            {item.isNonStandard ? '  •  нестандартный' : ''}
                        </Text>

                        {item.medications ? (
                            <Text style={[styles.metaText, { color: colors.muted }]}>
                                Приём: {item.medications}
                            </Text>
                        ) : null}

                        {item.note ? (
                            <Text style={[styles.metaText, { color: colors.text }]}>{item.note}</Text>
                        ) : null}

                        <Pressable onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
                            <Text style={{ color: colors.high, fontSize: 13, fontWeight: '600' }}>Удалить</Text>
                        </Pressable>
                    </View>
                );
            })}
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
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 8
    },
    chip: {
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 7
    },
    chipText: {
        fontSize: 13,
        fontWeight: '600'
    },
    card: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
        gap: 10
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700'
    },
    row3: {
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
        fontSize: 15
    },
    multiline: {
        minHeight: 64,
        textAlignVertical: 'top'
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12
    },
    switchLabel: {
        flex: 1,
        fontSize: 14
    },
    saveBtn: {
        borderRadius: 12,
        paddingVertical: 13,
        alignItems: 'center',
        marginTop: 4
    },
    saveBtnText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700'
    },
    listHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 4
    },
    itemTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline'
    },
    bpText: {
        fontSize: 22,
        fontWeight: '800'
    },
    metaText: {
        fontSize: 13,
        lineHeight: 18
    },
    deleteBtn: {
        alignSelf: 'flex-start',
        marginTop: 2
    },
});