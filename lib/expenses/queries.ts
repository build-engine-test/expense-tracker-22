import { desc } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { db } from "../db/index";
import { expenses, type Expense } from "../db/schema";

/**
 * Returns all expenses ordered by createdAt descending (newest first).
 */
export async function listExpenses(): Promise<Expense[]> {
  return db.select().from(expenses).orderBy(desc(expenses.createdAt));
}

/**
 * Returns the sum of all expense amounts as a number (dollars).
 * Returns 0 when there are no expenses.
 */
export async function getTotal(): Promise<number> {
  const rows = await db
    .select({ total: sql<string>`SUM(${expenses.amount})` })
    .from(expenses);

  const raw = rows[0]?.total ?? null;
  if (raw === null || raw === undefined) {
    return 0;
  }
  const parsed = Number(raw);
  return parsed;
}
