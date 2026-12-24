import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { ColorValue } from 'react-native';
import { useAppTheme } from '../../src/theme/ThemeContext';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

function TabIcon({
                     name,
                     color,
                     fallbackColor,
                     focused,
                 }: {
    name: IoniconName;
    color?: ColorValue | string | null;
    fallbackColor: string;
    focused: boolean;
}) {
    const resolvedColor =
        typeof color === 'string' && color.length > 0 ? color : fallbackColor;

    return <Ionicons name={name} size={focused ? 24 : 22} color={resolvedColor} />;
}

export default function TabsLayout() {
    const { colors } = useAppTheme();

    return (
        <Tabs
            screenOptions={{
                headerStyle: { backgroundColor: colors.card },
                headerTintColor: colors.text,
                headerShadowVisible: false,
                tabBarStyle: {
                    backgroundColor: colors.card,
                    borderTopColor: colors.border,
                },
                tabBarActiveTintColor: colors.accent,
                tabBarInactiveTintColor: colors.muted,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Сегодня',
                    tabBarLabel: 'Сегодня',
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon
                            name={focused ? 'heart' : 'heart-outline'}
                            color={color}
                            fallbackColor={colors.muted}
                            focused={focused}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="stats"
                options={{
                    title: 'Статистика',
                    tabBarLabel: 'Графики',
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon
                            name={focused ? 'stats-chart' : 'stats-chart-outline'}
                            color={color}
                            fallbackColor={colors.muted}
                            focused={focused}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="search"
                options={{
                    title: 'Поиск и дни',
                    tabBarLabel: 'Поиск',
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon
                            name={focused ? 'search' : 'search-outline'}
                            color={color}
                            fallbackColor={colors.muted}
                            focused={focused}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="export"
                options={{
                    title: 'Экспорт и бэкап',
                    tabBarLabel: 'Экспорт',
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon
                            name={focused ? 'download' : 'download-outline'}
                            color={color}
                            fallbackColor={colors.muted}
                            focused={focused}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="guides"
                options={{
                    title: 'Советы и напоминания',
                    tabBarLabel: 'Советы',
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon
                            name={focused ? 'book' : 'book-outline'}
                            color={color}
                            fallbackColor={colors.muted}
                            focused={focused}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}