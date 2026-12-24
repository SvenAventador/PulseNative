import {
    index,
    integer,
    real,
    sqliteTable,
    text
} from 'drizzle-orm/sqlite-core';

export const readings = sqliteTable(
    'readings',
    {
        id: integer('id').primaryKey({ autoIncrement: true }),
        recordedAt: text('recorded_at').notNull(),
        systolic: integer('systolic').notNull(),
        diastolic: integer('diastolic').notNull(),
        pulse: integer('pulse'),
        temperature: real('temperature'),
        wellbeing: integer('wellbeing').notNull().default(3),
        medications: text('medications').notNull().default(''),
        note: text('note').notNull().default(''),
        isNonStandard: integer('is_non_standard', { mode: 'boolean' })
            .notNull()
            .default(false),
    },
    (table) => [
        index('idx_readings_recorded_at').on(table.recordedAt),
        index('idx_readings_temperature').on(table.temperature),
        index('idx_readings_non_standard').on(table.isNonStandard),
    ]
);

export type Reading = typeof readings.$inferSelect;
export type NewReading = typeof readings.$inferInsert;