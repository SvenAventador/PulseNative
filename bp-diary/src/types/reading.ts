export type WellbeingLevel = 1 | 2 | 3 | 4 | 5;
export type DayPeriod = 'morning' | 'evening' | 'other';
export type SortOrder = 'desc' | 'asc';

export interface ReadingFilter {
    fromIso?: string;
    toIso?: string;
    minTemp?: number;
    maxTemp?: number;
    wellbeing?: WellbeingLevel;
    queryText?: string;
    excludeNonStandard?: boolean;
    sortOrder?: SortOrder;
}

export interface PeriodAverage {
    period: DayPeriod;
    count: number;
    avgSystolic: number | null;
    avgDiastolic: number | null;
    avgPulse: number | null;
    avgTemperature: number | null;
}