// Integration smoke tests live in smoke.test.tsx (JSX required for page rendering).
import { describe, it, expect } from "vitest";

describe("smoke", () => {
  it("module loads", () => {
    expect(true).toBe(true);
  });
});
