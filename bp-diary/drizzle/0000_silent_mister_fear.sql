CREATE TABLE `readings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`recorded_at` text NOT NULL,
	`systolic` integer NOT NULL,
	`diastolic` integer NOT NULL,
	`pulse` integer,
	`temperature` real,
	`wellbeing` integer DEFAULT 3 NOT NULL,
	`medications` text DEFAULT '' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`is_non_standard` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_readings_recorded_at` ON `readings` (`recorded_at`);--> statement-breakpoint
CREATE INDEX `idx_readings_temperature` ON `readings` (`temperature`);--> statement-breakpoint
CREATE INDEX `idx_readings_non_standard` ON `readings` (`is_non_standard`);