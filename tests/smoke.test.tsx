/**
 * Integration smoke tests for app/page.tsx.
 * Uses renderToStaticMarkup so no jsdom / browser env required.
 * Queries and client components are mocked.
 */
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { Expense } from "@/lib/db/schema";

// ── Mock next/cache (pulled in transitively by actions) ─────────────────────
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), redirect: vi.fn() }));

// ── Mock the server action pulled in by ExpenseList delete buttons ───────────
vi.mock("@/app/_actions/delete-expense", () => ({ deleteExpense: vi.fn() }));

// ── Mock the add-expense action ──────────────────────────────────────────────
vi.mock("@/app/_actions/add-expense", () => ({ addExpense: vi.fn() }));

// ── Stub ExpenseForm (it's a "use client" component with React hooks that
//    are not available in a server-rendering test context) ───────────────────
vi.mock("@/app/_components/expense-form", () => ({
  ExpenseForm: () => (
    <form data-testid="expense-form">
      <label htmlFor="amount">Amount</label>
      <input id="amount" name="amount" />
      <label htmlFor="category">Category</label>
      <input id="category" name="category" />
      <label htmlFor="note">Note</label>
      <input id="note" name="note" />
      <button type="submit">Add expense</button>
    </form>
  ),
}));

// ── Mock the queries module ──────────────────────────────────────────────────
vi.mock("@/lib/expenses/queries", () => ({
  listExpenses: vi.fn(),
  getTotal: vi.fn(),
}));

import { listExpenses, getTotal } from "@/lib/expenses/queries";
import Page from "@/app/page";

const makeExpense = (overrides: Partial<Expense> = {}): Expense => ({
  id: BigInt(1),
  amount: "12.50",
  category: "coffee",
  note: null,
  createdAt: new Date("2024-01-15T12:00:00Z"),
  ...overrides,
});

describe("app/page.tsx smoke tests", () => {
  describe("page_renders_empty_state", () => {
    it("shows Total spent: $0.00 and No expenses yet when there are no expenses", async () => {
      vi.mocked(listExpenses).mockResolvedValue([]);
      vi.mocked(getTotal).mockResolvedValue(0);

      const element = await Page();
      const html = renderToStaticMarkup(element);

      expect(html).toContain("Total spent: $0.00");
      expect(html).toContain("No expenses yet");
    });
  });

  describe("page_renders_with_data", () => {
    it("shows Total spent: $12.50 and the coffee row when one expense exists", async () => {
      const expense = makeExpense({ amount: "12.50", category: "coffee" });
      vi.mocked(listExpenses).mockResolvedValue([expense]);
      vi.mocked(getTotal).mockResolvedValue(12.5);

      const element = await Page();
      const html = renderToStaticMarkup(element);

      expect(html).toContain("Total spent: $12.50");
      expect(html).toContain("coffee");
    });
  });

  describe("form_present", () => {
    it("renders the expense form with Amount, Category, Note inputs and Add expense button", async () => {
      vi.mocked(listExpenses).mockResolvedValue([]);
      vi.mocked(getTotal).mockResolvedValue(0);

      const element = await Page();
      const html = renderToStaticMarkup(element);

      expect(html).toContain("Amount");
      expect(html).toContain("Category");
      expect(html).toContain("Note");
      expect(html).toContain("Add expense");
    });
  });
});
