import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState
} from 'react';
import { useColorScheme } from 'react-native';
import * as SQLite from 'expo-sqlite';
import {
    darkColors,
    lightColors,
    type ThemeColors,
    type ThemeMode
} from './colors';

interface ThemeContextValue {
    mode: ThemeMode;
    setMode: (mode: ThemeMode) => void;
    isDark: boolean;
    colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const PREFS_DB = 'bp_prefs.db';

async function loadSavedThemeMode(): Promise<ThemeMode | null> {
    try {
        const db = await SQLite.openDatabaseAsync(PREFS_DB);
        await db.execAsync('CREATE TABLE IF NOT EXISTS prefs (key TEXT PRIMARY KEY, value TEXT NOT NULL);');

        const row = await db.getFirstAsync<{ value: string }>(
            "SELECT value FROM prefs WHERE key = 'theme_mode' LIMIT 1;"
        );

        if (row?.value === 'light' ||
            row?.value === 'dark' ||
            row?.value === 'system')
            return row.value;

        return null;
    } catch {
        return null;
    }
}

async function saveThemeMode(mode: ThemeMode): Promise<void> {
    try {
        const db = await SQLite.openDatabaseAsync(PREFS_DB);
        await db.execAsync('CREATE TABLE IF NOT EXISTS prefs (key TEXT PRIMARY KEY, value TEXT NOT NULL);');

        await db.runAsync(
            "INSERT OR REPLACE INTO prefs (key, value) VALUES ('theme_mode', ?);",
            [mode]
        );
    } catch {

    }
}

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
    const systemScheme = useColorScheme();
    const [mode, setModeState] = useState<ThemeMode>('system');

    useEffect(() => {
        loadSavedThemeMode().then((saved) => {
            if (saved)
                setModeState(saved);
        });
    }, []);

    const setMode = (next: ThemeMode) => {
        setModeState(next);
        void saveThemeMode(next);
    };

    const isDark = mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
    const colors = isDark ? darkColors : lightColors;

    const value = useMemo(
        () => ({ mode, setMode, isDark, colors }),
        [mode, isDark, colors]
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeContextValue {
    const ctx = useContext(ThemeContext);

    if (!ctx)
        throw new Error('useAppTheme должен использоваться внутри AppThemeProvider');

    return ctx;
}