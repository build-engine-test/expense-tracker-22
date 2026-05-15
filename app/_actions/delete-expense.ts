"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { expenses } from "@/lib/db/schema";

type ActionResult = { ok: true } | { ok: false; error: string };

export async function deleteExpense(id: number): Promise<ActionResult> {
  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, error: "Invalid expense id." };
  }

  await db.delete(expenses).where(eq(expenses.id, BigInt(id)));

  revalidatePath("/");
  return { ok: true };
}
