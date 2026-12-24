export const lightColors = {
    bg: '#F4F6F9',
    card: '#FFFFFF',
    cardAlt: '#EEF2F6',
    text: '#0F172A',
    muted: '#64748B',
    border: '#E2E8F0',
    accent: '#2563EB',
    accentSoft: '#DBEAFE',
    normal: '#16A34A',
    elevated: '#D97706',
    high: '#DC2626',
    low: '#0284C7',
    warningBg: '#FEF3C7',
};

export const darkColors = {
    bg: '#090D16',
    card: '#121826',
    cardAlt: '#1B2436',
    text: '#F8FAFC',
    muted: '#94A3B8',
    border: '#263248',
    accent: '#60A5FA',
    accentSoft: '#1E3A5F',
    normal: '#4ADE80',
    elevated: '#FBBF24',
    high: '#F87171',
    low: '#38BDF8',
    warningBg: '#3B2F13',
};

export type ThemeColors = typeof lightColors;
export type ThemeMode = 'system' | 'light' | 'dark';