CREATE TABLE `games` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`console` text NOT NULL,
	`genre` text NOT NULL,
	`publisher` text NOT NULL,
	`release_year` integer NOT NULL,
	`price` integer NOT NULL,
	`stock` integer DEFAULT 1 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	CONSTRAINT "games_title_length" CHECK(length("games"."title") between 1 and 100),
	CONSTRAINT "games_publisher_length" CHECK(length("games"."publisher") between 1 and 100),
	CONSTRAINT "games_price_positive" CHECK("games"."price" > 0),
	CONSTRAINT "games_stock_not_negative" CHECK("games"."stock" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `games_title_console_unique` ON `games` ("title" collate nocase,"console" collate nocase);--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`game_id` integer NOT NULL,
	`type` text NOT NULL,
	`game_title` text NOT NULL,
	`game_console` text NOT NULL,
	`amount` integer NOT NULL,
	`cash_paid` integer,
	`change_given` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "transactions_amount_positive" CHECK("transactions"."amount" > 0),
	CONSTRAINT "transactions_payment_consistent" CHECK(("transactions"."type" = 'BUY'
        and "transactions"."cash_paid" is not null
        and "transactions"."change_given" is not null
        and "transactions"."cash_paid" >= "transactions"."amount"
        and "transactions"."change_given" = "transactions"."cash_paid" - "transactions"."amount")
      or ("transactions"."type" = 'SELL' and "transactions"."cash_paid" is null and "transactions"."change_given" is null))
);
--> statement-breakpoint
CREATE INDEX `transactions_created_at_idx` ON `transactions` ("created_at" desc);--> statement-breakpoint
CREATE INDEX `transactions_game_id_idx` ON `transactions` (`game_id`);