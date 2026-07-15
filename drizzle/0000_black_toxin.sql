CREATE TABLE `submissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`client_key` text NOT NULL,
	`submission_time` text NOT NULL,
	`invitation_status` text NOT NULL,
	`selected_date` text,
	`custom_date` text,
	`selected_food` text,
	`custom_food` text,
	`selected_activities` text,
	`custom_activity` text,
	`additional_message` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `submissions_client_key_unique` ON `submissions` (`client_key`);