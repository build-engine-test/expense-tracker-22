import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock next/cache before importing the action
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

// Mock the db module
vi.mock("@/lib/db", () => {
  const insertMock = vi.fn().mockReturnThis();
  const valuesMock = vi.fn().mockResolvedValue([]);
  return {
    db: {
      insert: insertMock.mockReturnValue({ values: valuesMock }),
    },
  };
});

import { addExpense } from "./add-expense";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

function makeFormData(fields: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    fd.append(k, v);
  }
  return fd;
}

describe("addExpense server action", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("rejects_non_positive_amount", () => {
    it("returns {ok:false} when amount is '0'", async () => {
      const result = await addExpense(undefined, makeFormData({ amount: "0", category: "food", note: "" }));
      expect(result.ok).toBe(false);
      expect((db.insert as ReturnType<typeof vi.fn>)).not.toHaveBeenCalled();
    });

    it("returns {ok:false} when amount is '-5'", async () => {
      const result = await addExpense(undefined, makeFormData({ amount: "-5", category: "food", note: "" }));
      expect(result.ok).toBe(false);
      expect((db.insert as ReturnType<typeof vi.fn>)).not.toHaveBeenCalled();
    });

    it("returns {ok:false} when amount is 'abc'", async () => {
      const result = await addExpense(undefined, makeFormData({ amount: "abc", category: "food", note: "" }));
      expect(result.ok).toBe(false);
      expect((db.insert as ReturnType<typeof vi.fn>)).not.toHaveBeenCalled();
    });
  });

  describe("rejects_too_many_decimals", () => {
    it("returns {ok:false} when amount is '1.234'", async () => {
      const result = await addExpense(undefined, makeFormData({ amount: "1.234", category: "food", note: "" }));
      expect(result.ok).toBe(false);
      expect((db.insert as ReturnType<typeof vi.fn>)).not.toHaveBeenCalled();
    });
  });

  describe("rejects_empty_category", () => {
    it("returns {ok:false} when category is empty string", async () => {
      const result = await addExpense(undefined, makeFormData({ amount: "10.00", category: "", note: "" }));
      expect(result.ok).toBe(false);
      expect((db.insert as ReturnType<typeof vi.fn>)).not.toHaveBeenCalled();
    });

    it("returns {ok:false} when category is whitespace only", async () => {
      const result = await addExpense(undefined, makeFormData({ amount: "10.00", category: "   ", note: "" }));
      expect(result.ok).toBe(false);
      expect((db.insert as ReturnType<typeof vi.fn>)).not.toHaveBeenCalled();
    });
  });

  describe("accepts_valid_input", () => {
    it("calls db.insert with correct values and returns {ok:true}", async () => {
      const insertReturnMock = { values: vi.fn().mockResolvedValue([]) };
      (db.insert as ReturnType<typeof vi.fn>).mockReturnValue(insertReturnMock);

      const result = await addExpense(
        undefined,
        makeFormData({ amount: "12.50", category: "coffee", note: "" })
      );

      expect(result.ok).toBe(true);
      expect(db.insert).toHaveBeenCalledTimes(1);
      expect(insertReturnMock.values).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: "12.50",
          category: "coffee",
          note: null,
        })
      );
      expect(revalidatePath).toHaveBeenCalledWith("/");
    });
  });
});
