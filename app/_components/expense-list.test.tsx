import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { Expense } from "@/lib/db/schema";

// Mock the server action
vi.mock("@/app/_actions/delete-expense", () => ({
  deleteExpense: vi.fn(),
}));

// Mock next/cache (used transitively)
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { ExpenseList } from "./expense-list";

const makeExpense = (overrides: Partial<Expense> = {}): Expense => ({
  id: BigInt(1),
  amount: "10.00",
  category: "Food",
  note: null,
  createdAt: new Date("2024-01-15T12:00:00Z"),
  ...overrides,
});

describe("ExpenseList", () => {
  describe("empty_state", () => {
    it("renders a single row with 'No expenses yet' when expenses is empty", () => {
      const html = renderToStaticMarkup(<ExpenseList expenses={[]} />);
      // Should contain the empty state message
      expect(html).toContain("No expenses yet");
      // Count data rows (tr elements in tbody area) — should only have the one empty row
      // The table has a header row plus one empty-state row
      const trMatches = (html.match(/<tr/g) ?? []).length;
      expect(trMatches).toBe(2); // 1 header + 1 empty state
    });
  });

  describe("renders_rows", () => {
    it("renders two data rows with formatted amounts and categories", () => {
      const expenses: Expense[] = [
        makeExpense({ id: BigInt(1), amount: "12.50", category: "Coffee" }),
        makeExpense({ id: BigInt(2), amount: "99.99", category: "Groceries" }),
      ];
      const html = renderToStaticMarkup(<ExpenseList expenses={expenses} />);

      // formatted USD amounts
      expect(html).toContain("$12.50");
      expect(html).toContain("$99.99");

      // categories
      expect(html).toContain("Coffee");
      expect(html).toContain("Groceries");

      // 1 header row + 2 data rows = 3 total
      const trMatches = (html.match(/<tr/g) ?? []).length;
      expect(trMatches).toBe(3);
    });
  });

  describe("delete_button_per_row", () => {
    it("each data row contains a Delete button", () => {
      const expenses: Expense[] = [
        makeExpense({ id: BigInt(1), amount: "5.00", category: "Transport" }),
        makeExpense({ id: BigInt(2), amount: "20.00", category: "Lunch" }),
      ];
      const html = renderToStaticMarkup(<ExpenseList expenses={expenses} />);

      // Count Delete buttons
      const deleteMatches = (html.match(/Delete/g) ?? []).length;
      expect(deleteMatches).toBe(2);

      // Should have submit buttons
      const buttonMatches = (html.match(/<button[^>]*type="submit"/g) ?? []).length;
      expect(buttonMatches).toBe(2);
    });

    it("empty state row does not contain a Delete button", () => {
      const html = renderToStaticMarkup(<ExpenseList expenses={[]} />);
      expect(html).not.toContain("Delete");
    });
  });
});
