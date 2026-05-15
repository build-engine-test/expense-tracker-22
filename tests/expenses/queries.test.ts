import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the db module before importing queries
vi.mock("../../lib/db/index", () => {
  const mockDb = {
    select: vi.fn(),
  };
  return { db: mockDb };
});

import { db } from "../../lib/db/index";
import { listExpenses, getTotal } from "../../lib/expenses/queries";

const mockDb = db as unknown as {
  select: ReturnType<typeof vi.fn>;
};

describe("listExpenses", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("list_returns_ordered: returns array from db ordered by createdAt desc", async () => {
    const fakeRows = [
      {
        id: BigInt(2),
        amount: "20.00",
        category: "food",
        note: null,
        createdAt: new Date("2024-01-02"),
      },
      {
        id: BigInt(1),
        amount: "10.00",
        category: "coffee",
        note: "morning",
        createdAt: new Date("2024-01-01"),
      },
    ];

    // Build the fluent chain mock: db.select().from().orderBy() => fakeRows
    const orderByMock = vi.fn().mockResolvedValue(fakeRows);
    const fromMock = vi.fn().mockReturnValue({ orderBy: orderByMock });
    mockDb.select.mockReturnValue({ from: fromMock });

    const result = await listExpenses();

    expect(mockDb.select).toHaveBeenCalledOnce();
    expect(fromMock).toHaveBeenCalledOnce();
    expect(orderByMock).toHaveBeenCalledOnce();
    expect(result).toEqual(fakeRows);
  });
});

describe("getTotal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("total_handles_empty: returns 0 when SUM aggregate yields null", async () => {
    const orderByMock = vi.fn().mockResolvedValue([{ total: null }]);
    const fromMock = vi.fn().mockReturnValue({ orderBy: orderByMock });
    mockDb.select.mockReturnValue({ from: fromMock });

    // getTotal uses a different query chain - rebuild for getTotal
    // getTotal does db.select({total: sql...}).from(expenses) - no orderBy
    // Let's re-mock for the actual shape getTotal uses
    vi.clearAllMocks();

    const fromMockTotal = vi.fn().mockResolvedValue([{ total: null }]);
    mockDb.select.mockReturnValue({ from: fromMockTotal });

    const result = await getTotal();
    expect(result).toBe(0);
  });

  it("total_parses_decimal_string: returns 42.5 when SUM aggregate yields '42.50'", async () => {
    const fromMockTotal = vi.fn().mockResolvedValue([{ total: "42.50" }]);
    mockDb.select.mockReturnValue({ from: fromMockTotal });

    const result = await getTotal();
    expect(result).toBe(42.5);
  });
});
