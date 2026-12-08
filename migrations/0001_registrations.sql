CREATE TABLE `rate_limits` (
	`key` text PRIMARY KEY NOT NULL,
	`window_start` integer NOT NULL,
	`count` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `registrations` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`name` text NOT NULL,
	`contact_type` text NOT NULL,
	`contact` text NOT NULL,
	`interests` text NOT NULL,
	`ticket_token` text NOT NULL,
	`created_at` text NOT NULL,
	`consent_version` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `registrations_ticket_token_unique` ON `registrations` (`ticket_token`);--> statement-breakpoint
CREATE UNIQUE INDEX `unique_event_contact` ON `registrations` (`event_id`,`contact_type`,`contact`);