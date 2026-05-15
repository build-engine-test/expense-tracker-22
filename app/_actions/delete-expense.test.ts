import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the db module
vi.mock("@/lib/db", () => {
  const whereMock = vi.fn().mockResolvedValue(undefined);
  const deleteMock = vi.fn().mockReturnValue({ where: whereMock });
  return {
    db: {
      delete: deleteMock,
    },
    __whereMock: whereMock,
    __deleteMock: deleteMock,
  };
});

// Mock next/cache
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

// Mock "use server" - not needed in tests
vi.mock("../_actions/delete-expense", async () => {
  const actual = await vi.importActual("../_actions/delete-expense");
  return actual;
});

import { deleteExpense } from "./delete-expense";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

describe("deleteExpense", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset the where mock to resolve successfully
    const deleteFn = db.delete as ReturnType<typeof vi.fn>;
    const whereFn = vi.fn().mockResolvedValue(undefined);
    deleteFn.mockReturnValue({ where: whereFn });
  });

  describe("rejects_invalid_id", () => {
    it("rejects id=0", async () => {
      const result = await deleteExpense(0);
      expect(result).toEqual({ ok: false, error: expect.any(String) });
      expect(db.delete).not.toHaveBeenCalled();
    });

    it("rejects id=-1", async () => {
      const result = await deleteExpense(-1);
      expect(result).toEqual({ ok: false, error: expect.any(String) });
      expect(db.delete).not.toHaveBeenCalled();
    });

    it("rejects id=NaN", async () => {
      const result = await deleteExpense(NaN);
      expect(result).toEqual({ ok: false, error: expect.any(String) });
      expect(db.delete).not.toHaveBeenCalled();
    });

    it("rejects id=1.5 (non-integer)", async () => {
      const result = await deleteExpense(1.5);
      expect(result).toEqual({ ok: false, error: expect.any(String) });
      expect(db.delete).not.toHaveBeenCalled();
    });
  });

  describe("deletes_on_valid_id", () => {
    it("calls db.delete with where clause and returns {ok:true} for id=7", async () => {
      const result = await deleteExpense(7);
      expect(result).toEqual({ ok: true });
      expect(db.delete).toHaveBeenCalledTimes(1);
      expect(revalidatePath).toHaveBeenCalledWith("/");
    });
  });
});
