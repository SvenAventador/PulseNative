import React, { useState } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../../src/theme/ThemeContext';
import {
    GUIDE_ARTICLES,
    GUIDE_DISCLAIMER
} from '../../src/data/guides';
import {
    cancelReminder,
    requestReminderPermissions,
    scheduleDailyReminder,
} from '../../src/services/remindersService';

const MORNING_ID = 'bp-morning-reminder';
const EVENING_ID = 'bp-evening-reminder';

export default function GuidesScreen() {
    const router = useRouter();
    const { colors } = useAppTheme();

    const [morningEnabled, setMorningEnabled] = useState(false);
    const [eveningEnabled, setEveningEnabled] = useState(false);

    const toggleMorning = async (value: boolean) => {
        if (value) {
            const ok = await requestReminderPermissions();
            if (!ok) {
                Alert.alert('Нет разрешения', 'Включи уведомления для приложения в настройках iPhone.');
                return;
            }
            await scheduleDailyReminder(
                MORNING_ID,
                8,
                30,
                'Утренний замер давления',
                'Не забудь записать давление, пульс и самочувствие.'
            );
            setMorningEnabled(true);
        } else {
            await cancelReminder(MORNING_ID);
            setMorningEnabled(false);
        }
    };

    const toggleEvening = async (value: boolean) => {
        if (value) {
            const ok = await requestReminderPermissions();
            if (!ok) {
                Alert.alert('Нет разрешения', 'Включи уведомления для приложения в настройках iPhone.');
                return;
            }
            await scheduleDailyReminder(
                EVENING_ID,
                21,
                0,
                'Вечерний замер давления',
                'Время зафиксировать вечерние показатели и приём препаратов.'
            );
            setEveningEnabled(true);
        } else {
            await cancelReminder(EVENING_ID);
            setEveningEnabled(false);
        }
    };

    return (
        <ScrollView
            style={[styles.screen, { backgroundColor: colors.bg }]}
            contentContainerStyle={styles.content}
        >
            {/* Напоминания */}
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.title, { color: colors.text }]}>Напоминания</Text>

                <View style={styles.switchRow}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.itemTitle, { color: colors.text }]}>Утро (08:30)</Text>
                        <Text style={[styles.muted, { color: colors.muted }]}>Локальное уведомление</Text>
                    </View>
                    <Switch value={morningEnabled} onValueChange={toggleMorning} />
                </View>

                <View style={styles.switchRow}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.itemTitle, { color: colors.text }]}>Вечер (21:00)</Text>
                        <Text style={[styles.muted, { color: colors.muted }]}>Локальное уведомление</Text>
                    </View>
                    <Switch value={eveningEnabled} onValueChange={toggleEvening} />
                </View>
            </View>

            {/* Карточки рекомендаций */}
            <Text style={[styles.title, { color: colors.text }]}>Полезные рекомендации</Text>

            {GUIDE_ARTICLES.map((article) => (
                <Pressable
                    key={article.id}
                    onPress={() => router.push(`/guide/${article.id}`)}
                    style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                    <View style={styles.cardTop}>
                        <Text style={[styles.itemTitle, { color: colors.text, flex: 1 }]}>{article.title}</Text>
                        <Text style={[styles.muted, { color: colors.muted }]}>{article.readTime}</Text>
                    </View>
                    <Text style={[styles.muted, { color: colors.muted }]}>{article.subtitle}</Text>
                </Pressable>
            ))}

            <View style={[styles.disclaimer, { backgroundColor: colors.warningBg, borderColor: colors.border }]}>
                <Text style={[styles.disclaimerText, { color: colors.text }]}>{GUIDE_DISCLAIMER}</Text>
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
        gap: 12,
        paddingBottom: 36
    },
    card: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
        gap: 8
    },
    title: {
        fontSize: 17,
        fontWeight: '700'
    },
    itemTitle: {
        fontSize: 15,
        fontWeight: '700'
    },
    muted: {
        fontSize: 13
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12
    },
    cardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8
    },
    disclaimer: {
        borderWidth: 1,
        borderRadius: 14,
        padding: 14
    },
    disclaimerText: {
        fontSize: 13,
        lineHeight: 19
    },
});