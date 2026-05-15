import {
  bigserial,
  check,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const expenses = pgTable(
  "expenses",
  {
    id: bigserial("id", { mode: "bigint" }).primaryKey(),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    category: text("category").notNull(),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("expenses_created_at_idx").on(sql`${table.createdAt} DESC`),
    check("amount_positive", sql`${table.amount} > 0`),
    check("category_nonempty", sql`length(${table.category}) > 0`),
  ]
);

export type Expense = typeof expenses.$inferSelect;
export type NewExpense = typeof expenses.$inferInsert;
