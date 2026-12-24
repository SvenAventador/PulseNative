import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useAppTheme } from '../../src/theme/ThemeContext';
import { GUIDE_ARTICLES, GUIDE_DISCLAIMER } from '../../src/data/guides';

export default function GuideDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { colors } = useAppTheme();

    const article =
        GUIDE_ARTICLES.find((item) => item.id === id) ?? GUIDE_ARTICLES[0];

    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Рекомендация',
                    headerShown: true,
                    headerBackVisible: false,
                    headerLeft: () => null,
                    headerBackTitle: 'Назад',
                    headerStyle: { backgroundColor: colors.card },
                    headerTintColor: colors.text,
                    headerShadowVisible: false,
                }}
            />
            <ScrollView
                style={[styles.screen, { backgroundColor: colors.bg }]}
                contentContainerStyle={styles.content}
                contentInsetAdjustmentBehavior="automatic"
            >
                <View
                    style={[
                        styles.card,
                        { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                >
                    <Text style={[styles.meta, { color: colors.muted }]}>
                        {article.readTime}
                    </Text>
                    <Text style={[styles.title, { color: colors.text }]}>
                        {article.title}
                    </Text>
                    <Text style={[styles.subtitle, { color: colors.muted }]}>
                        {article.subtitle}
                    </Text>

                    {article.sections.map((paragraph, idx) => (
                        <Text key={idx} style={[styles.paragraph, { color: colors.text }]}>
                            {idx + 1}. {paragraph}
                        </Text>
                    ))}
                </View>

                <View
                    style={[
                        styles.disclaimer,
                        { backgroundColor: colors.warningBg, borderColor: colors.border },
                    ]}
                >
                    <Text style={[styles.disclaimerText, { color: colors.text }]}>
                        {GUIDE_DISCLAIMER}
                    </Text>
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    content: {
        padding: 16,
        gap: 14,
        paddingBottom: 36,
    },
    card: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 16,
        gap: 12,
    },
    meta: {
        fontSize: 12,
        fontWeight: '600',
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 20,
    },
    paragraph: {
        fontSize: 15,
        lineHeight: 22,
    },
    disclaimer: {
        borderWidth: 1,
        borderRadius: 14,
        padding: 14,
    },
    disclaimerText: {
        fontSize: 13,
        lineHeight: 19,
    },
});