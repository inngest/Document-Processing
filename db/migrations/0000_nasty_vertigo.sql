CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`action` text NOT NULL,
	`user_id` text,
	`changes` text,
	`timestamp` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE TABLE `batches` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`total_documents` integer DEFAULT 0,
	`completed_documents` integer DEFAULT 0,
	`failed_documents` integer DEFAULT 0,
	`status` text DEFAULT 'processing',
	`created_by` text,
	`created_at` integer DEFAULT (unixepoch()),
	`completed_at` integer
);
--> statement-breakpoint
CREATE TABLE `contacts` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text,
	`role` text,
	`notification_preferences` text DEFAULT '{}',
	`created_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX `contacts_email_unique` ON `contacts` (`email`);--> statement-breakpoint
CREATE TABLE `documents` (
	`id` text PRIMARY KEY NOT NULL,
	`filename` text NOT NULL,
	`file_path` text NOT NULL,
	`file_size` integer NOT NULL,
	`mime_type` text NOT NULL,
	`status` text DEFAULT 'uploaded',
	`batch_id` text,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE TABLE `processing_results` (
	`id` text PRIMARY KEY NOT NULL,
	`document_id` text NOT NULL,
	`extracted_text` text,
	`ai_analysis` text,
	`confidence_score` real,
	`final_results` text,
	`created_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `review_items` (
	`id` text PRIMARY KEY NOT NULL,
	`document_id` text NOT NULL,
	`item_type` text NOT NULL,
	`original_value` text,
	`ai_suggestion` text,
	`confidence_score` real,
	`human_decision` text,
	`human_corrections` text,
	`reviewer_id` text,
	`reviewed_at` integer,
	`created_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON UPDATE no action ON DELETE cascade
);
