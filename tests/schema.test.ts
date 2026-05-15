import { describe, it, expect } from "vitest";
import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";

describe("schema_exports_types", () => {
  it("expenses table and types are exported from @/lib/db/schema", async () => {
    const mod = await import("../lib/db/schema");

    // expenses table object should be exported
    expect(mod.expenses).toBeDefined();

    // Type-level checks via a value instantiation
    // We check the column names exist on the table
    const tableColumns = Object.keys(mod.expenses);
    expect(tableColumns).toContain("id");
  });

  it("Expense type has correct fields (shape check via inferSelect)", async () => {
    const mod = await import("../lib/db/schema");

    // The expenses table definition should exist and have proper columns
    // We verify via the Drizzle table object that columns match spec
    const cols = mod.expenses;

    // Drizzle tables expose columns as properties
    expect(cols).toHaveProperty("id");
    expect(cols).toHaveProperty("amount");
    expect(cols).toHaveProperty("category");
    expect(cols).toHaveProperty("note");
    expect(cols).toHaveProperty("createdAt");
  });
});

describe("migration_file_present", () => {
  it("a SQL file exists under drizzle/ containing CREATE TABLE expenses", () => {
    const drizzleDir = join(process.cwd(), "drizzle");
    expect(existsSync(drizzleDir), "drizzle/ directory should exist").toBe(true);

    const files = readdirSync(drizzleDir).filter((f) => f.endsWith(".sql"));
    expect(files.length, "at least one .sql file should exist under drizzle/").toBeGreaterThan(0);

    // Find the migration file that creates the expenses table
    const allSql = files
      .map((f) => readFileSync(join(drizzleDir, f), "utf-8"))
      .join("\n");

    expect(allSql).toMatch(/CREATE TABLE/i);
    expect(allSql).toMatch(/"expenses"/i);
    expect(allSql).toMatch(/"amount"/i);
    expect(allSql).toMatch(/"category"/i);
    expect(allSql).toMatch(/"note"/i);
    expect(allSql).toMatch(/"created_at"/i);
  });

  it("migration SQL contains an index on created_at", () => {
    const drizzleDir = join(process.cwd(), "drizzle");
    const files = readdirSync(drizzleDir).filter((f) => f.endsWith(".sql"));
    const allSql = files
      .map((f) => readFileSync(join(drizzleDir, f), "utf-8"))
      .join("\n");

    expect(allSql).toMatch(/expenses_created_at_idx/i);
    expect(allSql).toMatch(/created_at/i);
  });
});
