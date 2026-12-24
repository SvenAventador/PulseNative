import React from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';

export type WellbeingLevel = 1 | 2 | 3 | 4 | 5;

const OPTIONS: Array<{ value: WellbeingLevel; emoji: string; title: string }> = [
    { value: 1, emoji: '😫', title: 'Тяжело' },
    { value: 2, emoji: '😕', title: 'Плохо' },
    { value: 3, emoji: '😐', title: 'Норм' },
    { value: 4, emoji: '🙂', title: 'Хорошо' },
    { value: 5, emoji: '😄', title: 'Отлично' },
];

type Props = {
    value: WellbeingLevel | undefined;
    onChange: (value: WellbeingLevel | undefined) => void;
    allowClear?: boolean;
    label?: string;
};

export function WellbeingPicker({
                                    value,
                                    onChange,
                                    allowClear = false,
                                    label = 'Самочувствие',
                                }: Props) {
    const { colors } = useAppTheme();

    return (
        <View style={styles.wrap}>
            <View style={styles.header}>
                <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
                {allowClear && value !== undefined ? (
                    <Pressable onPress={() => onChange(undefined)}>
                        <Text style={[styles.clear, { color: colors.accent }]}>Сбросить</Text>
                    </Pressable>
                ) : null}
            </View>

            <View style={styles.row}>
                {OPTIONS.map((opt) => {
                    const active = value === opt.value;
                    return (
                        <Pressable
                            key={opt.value}
                            onPress={() => onChange(active && allowClear ? undefined : opt.value)}
                            accessibilityLabel={opt.title}
                            style={[
                                styles.btn,
                                {
                                    borderColor: active ? colors.accent : colors.border,
                                    backgroundColor: active ? colors.accent : colors.cardAlt,
                                },
                            ]}
                        >
                            <Text style={styles.emoji}>{opt.emoji}</Text>
                            <Text
                                style={[
                                    styles.caption,
                                    { color: active ? '#FFFFFF' : colors.muted },
                                ]}
                                numberOfLines={1}
                            >
                                {opt.value}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 6 },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    label: {
        fontSize: 12,
        fontWeight: '600'
    },
    clear: {
        fontSize: 12,
        fontWeight: '600'
    },
    row: {
        flexDirection: 'row',
        gap: 8
    },
    btn: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 12,
        paddingVertical: 8,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
    },
    emoji: {
        fontSize: 22,
        lineHeight: 26
    },
    caption: {
        fontSize: 11,
        fontWeight: '700'
    },
});