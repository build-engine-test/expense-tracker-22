"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { expenses } from "@/lib/db/schema";

type ActionResult = { ok: true } | { ok: false; error: string };

const AMOUNT_REGEX = /^\d+(\.\d{1,2})?$/;

export async function addExpense(
  _prevState: unknown,
  formData: FormData
): Promise<ActionResult> {
  const rawAmount = (formData.get("amount") ?? "").toString().trim();
  const rawCategory = (formData.get("category") ?? "").toString().trim();
  const rawNote = (formData.get("note") ?? "").toString().trim();

  // Validate amount format first (positive, at most 2 decimal places)
  if (!AMOUNT_REGEX.test(rawAmount)) {
    return { ok: false, error: "Amount must be a positive number with at most 2 decimal places." };
  }

  const amount = Number(rawAmount);

  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Amount must be a positive number." };
  }

  if (rawCategory.length === 0) {
    return { ok: false, error: "Category is required." };
  }

  const note = rawNote.length > 0 ? rawNote : null;

  await db.insert(expenses).values({
    amount: rawAmount,
    category: rawCategory,
    note,
  });

  revalidatePath("/");
  return { ok: true };
}
