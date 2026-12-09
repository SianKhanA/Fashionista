CREATE TABLE `catalog_edits` (`product_id` text PRIMARY KEY NOT NULL, `edits` text NOT NULL);
--> statement-breakpoint
CREATE TABLE `request_limits` (`bucket` text NOT NULL, `expires` integer NOT NULL, `count` integer NOT NULL, PRIMARY KEY(`bucket`, `expires`));
--> statement-breakpoint
CREATE INDEX `idx_request_limits_expiry` ON `request_limits` (`expires`);
