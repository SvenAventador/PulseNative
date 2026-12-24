import React from 'react';
import {
    StyleSheet,
    Text,
    View
} from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';
import type { BpReading } from '../db/readingsRepo';
import { formatDateTimeRu } from '../utils/date';

export function ReadingCard({ item }: { item: BpReading }) {
    const { colors } = useAppTheme();

    return (
        <View
            style={[
                styles.card,
                { backgroundColor: colors.cardAlt, borderColor: colors.border },
            ]}
        >
            <View style={styles.top}>
                <Text style={[styles.bp, { color: colors.text }]}>
                    {item.systolic}/{item.diastolic} мм рт. ст.
                </Text>
                <Text style={[styles.meta, { color: colors.muted }]}>
                    {formatDateTimeRu(item.recordedAt)}
                </Text>
            </View>

            <Text style={[styles.meta, { color: colors.muted }]}>
                Пульс: {item.pulse ?? '—'} · Темп.: {item.temperature ?? '—'} · Самочувствие: {item.wellbeing}/5
                {item.isNonStandard ? ' · Нестандартный' : ''}
            </Text>

            {item.medications ? (
                <Text style={[styles.text, { color: colors.text }]}>
                    Препараты: {item.medications}
                </Text>
            ) : null}

            {item.note ? (
                <Text style={[styles.text, { color: colors.text }]}>{item.note}</Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 10,
        gap: 4
    },
    top: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8
    },
    bp: {
        fontSize: 16,
        fontWeight: '700'
    },
    meta: {
        fontSize: 12
    },
    text: {
        fontSize: 13
    },
});