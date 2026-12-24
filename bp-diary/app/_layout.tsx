import React from 'react';
import {
    ActivityIndicator,
    Text,
    View,
    StyleSheet
} from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../drizzle/migrations';
import { db } from '../src/db/client';
import {
    AppThemeProvider,
    useAppTheme
} from '../src/theme/ThemeContext';

function RootNavigator() {
    const { isDark, colors } = useAppTheme();
    const { success, error } = useMigrations(db, migrations);

    if (error) {
        return (
            <View style={[styles.center, { backgroundColor: colors.bg }]}>
                <Text style={[styles.errorTitle, { color: colors.high }]}>
                    Ошибка миграции базы данных
                </Text>
                <Text style={[styles.errorText, { color: colors.muted }]}>
                    {error.message}
                </Text>
            </View>
        );
    }

    if (!success) {
        return (
            <View style={[styles.center, { backgroundColor: colors.bg }]}>
                <ActivityIndicator size="large" color={colors.accent} />
                <Text style={[styles.loadingText, { color: colors.muted }]}>
                    Подготавливаем дневник...
                </Text>
            </View>
        );
    }

    return (
        <>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
            </Stack>
        </>
    );
}

export default function RootLayout() {
    return (
        <AppThemeProvider>
            <RootNavigator />
        </AppThemeProvider>
    );
}

const styles = StyleSheet.create({
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        gap: 10,
    },
    errorTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    errorText: {
        fontSize: 14,
        textAlign: 'center',
    },
    loadingText: {
        fontSize: 14,
    },
});