import {
    and,
    asc,
    desc,
    eq,
    gte,
    isNotNull,
    like,
    lte,
    or
} from 'drizzle-orm';
import { db } from './client';
import {
    readings,
    type NewReading,
    type Reading
} from './schema';
import type {
    DayPeriod,
    PeriodAverage,
    ReadingFilter,
    WellbeingLevel
} from '../types/reading';

export function getDayPeriod(isoDate: string): DayPeriod {
    const hour = new Date(isoDate).getHours();

    if (hour >= 5 && hour < 12)
        return 'morning';
    if (hour >= 17 && hour <= 23)
        return 'evening';

    return 'other';
}

export async function addReading(input: NewReading): Promise<Reading> {
    const [created] = await db.insert(readings).values(input).returning();
    return created;
}

export async function updateReading(id: number, input: Partial<NewReading>): Promise<void> {
    await db.update(readings).set(input).where(eq(readings.id, id));
}

export async function deleteReading(id: number): Promise<void> {
    await db.delete(readings).where(eq(readings.id, id));
}

export async function getLastReading(): Promise<Reading | null> {
    const rows = await db
        .select()
        .from(readings)
        .orderBy(desc(readings.recordedAt), desc(readings.id))
        .limit(1);
    return rows[0] ?? null;
}

export async function searchReadings(filter: ReadingFilter = {}): Promise<Reading[]> {
    const conditions = [];

    if (filter.fromIso)
        conditions.push(gte(readings.recordedAt, filter.fromIso));
    if (filter.toIso)
        conditions.push(lte(readings.recordedAt, filter.toIso));

    if (typeof filter.minTemp === 'number')
        conditions.push(and(isNotNull(readings.temperature), gte(readings.temperature, filter.minTemp)));
    if (typeof filter.maxTemp === 'number')
        conditions.push(and(isNotNull(readings.temperature), lte(readings.temperature, filter.maxTemp)));

    if (filter.wellbeing)
        conditions.push(eq(readings.wellbeing, filter.wellbeing));
    if (filter.excludeNonStandard)
        conditions.push(eq(readings.isNonStandard, false));

    if (filter.queryText?.trim()) {
        const pattern = `%${filter.queryText.trim()}%`;
        conditions.push(or(like(readings.medications, pattern), like(readings.note, pattern)));
    }

    const orderCols =
        filter.sortOrder === 'asc'
            ? [asc(readings.recordedAt), asc(readings.id)]
            : [desc(readings.recordedAt), desc(readings.id)];

    const query = db.select().from(readings);
    return conditions.length
        ? query.where(and(...conditions)).orderBy(...orderCols)
        : query.orderBy(...orderCols);
}

export async function getMorningVsEveningAverages(
    fromIso?: string,
    toIso?: string,
    excludeNonStandard = true
): Promise<Record<DayPeriod, PeriodAverage>> {
    const items = await searchReadings({
        fromIso,
        toIso,
        excludeNonStandard,
        sortOrder: 'asc',
    });

    const buckets: Record<DayPeriod, Reading[]> = {
        morning: [],
        evening: [],
        other: [],
    };

    for (const item of items) {
        buckets[getDayPeriod(item.recordedAt)].push(item);
    }

    const calc = (period: DayPeriod, list: Reading[]): PeriodAverage => {
        if (!list.length) {
            return {
                period,
                count: 0,
                avgSystolic: null,
                avgDiastolic: null,
                avgPulse: null,
                avgTemperature: null,
            };
        }

        const avg = (nums: number[]) =>
            nums.length
                ? Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10
                : null;

        return {
            period,
            count: list.length,
            avgSystolic: avg(list.map((r) => r.systolic)),
            avgDiastolic: avg(list.map((r) => r.diastolic)),
            avgPulse: avg(list.map((r) => r.pulse).filter((v): v is number => v !== null)),
            avgTemperature: avg(
                list.map((r) => r.temperature).filter((v): v is number => v !== null)
            ),
        };
    };

    return {
        morning: calc('morning', buckets.morning),
        evening: calc('evening', buckets.evening),
        other: calc('other', buckets.other),
    };
}

export async function exportReadingsToJson(): Promise<string> {
    const all = await searchReadings({ sortOrder: 'asc' });
    return JSON.stringify(
        {
            version: 1,
            exportedAt: new Date().toISOString(),
            readings: all,
        },
        null,
        2
    );
}

export async function importReadingsFromJson(jsonText: string): Promise<number> {
    const parsed = JSON.parse(jsonText) as {
        readings?: Array<Partial<Reading>>;
    };

    if (!Array.isArray(parsed.readings))
        throw new Error('Неверный формат JSON-бэкапа');

    let imported = 0;

    for (const r of parsed.readings) {
        if (
            typeof r.recordedAt !== 'string' ||
            typeof r.systolic !== 'number' ||
            typeof r.diastolic !== 'number'
        )
            continue;

        const row: NewReading = {
            recordedAt: r.recordedAt,
            systolic: r.systolic,
            diastolic: r.diastolic,
            pulse: typeof r.pulse === 'number' ? r.pulse : null,
            temperature: typeof r.temperature === 'number' ? r.temperature : null,
            wellbeing: (r.wellbeing ?? 3) as WellbeingLevel,
            medications: r.medications ?? '',
            note: r.note ?? '',
            isNonStandard: Boolean(r.isNonStandard),
        };

        await addReading(row);
        imported += 1;
    }

    return imported;
}

export type BpReading = {
    id: number;
    recordedAt: string;
    systolic: number;
    diastolic: number;
    pulse: number | null;
    temperature: number | null;
    wellbeing: number;
    medications: string;
    note: string;
    isNonStandard: boolean;
};

export type SearchFilters = {
    fromIso?: string;
    toIso?: string;
    minTemp?: number;
    maxTemp?: number;
    wellbeing?: number;
    queryText?: string;
    excludeNonStandard?: boolean;
};