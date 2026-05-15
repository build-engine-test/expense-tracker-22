CREATE TABLE "expenses" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"amount" numeric(10, 2) NOT NULL,
	"category" text NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "amount_positive" CHECK ("expenses"."amount" > 0),
	CONSTRAINT "category_nonempty" CHECK (length("expenses"."category") > 0)
);
--> statement-breakpoint
CREATE INDEX "expenses_created_at_idx" ON "expenses" USING btree ("created_at" DESC);