import type { WellbeingLevel } from './reading';

export interface WellbeingMeta {
    level: WellbeingLevel;
    emoji: string;
    label: string;
}

export const WELLBEING_OPTIONS: WellbeingMeta[] = [
    { level: 1, emoji: '😫', label: 'Очень плохо' },
    { level: 2, emoji: '🙁', label: 'Плоховато' },
    { level: 3, emoji: '😐', label: 'Нормально' },
    { level: 4, emoji: '🙂', label: 'Хорошо' },
    { level: 5, emoji: '😄', label: 'Отлично' },
];

export type BpCategory = 'normal' | 'elevated' | 'high' | 'low';

export function classifyBloodPressure(systolic: number, diastolic: number): BpCategory {
    if (systolic < 90 || diastolic < 60)
        return 'low';
    if (systolic >= 140 || diastolic >= 90)
        return 'high';
    if (systolic >= 130 || diastolic >= 85)
        return 'elevated';

    return 'normal';
}