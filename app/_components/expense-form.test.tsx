// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ExpenseForm } from "./expense-form";

describe("ExpenseForm", () => {
  it("renders_fields: renders all three labeled inputs and submit button", () => {
    const mockAction = vi.fn();
    render(<ExpenseForm action={mockAction} />);

    expect(screen.getByLabelText(/amount/i)).toBeTruthy();
    expect(screen.getByLabelText(/category/i)).toBeTruthy();
    expect(screen.getByLabelText(/note/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /add expense/i })).toBeTruthy();
  });

  it("shows_error_on_failure: renders alert when initial state has error", () => {
    const mockAction = vi.fn();
    render(
      <ExpenseForm
        action={mockAction}
        initialState={{ ok: false, error: "Amount must be > 0" }}
      />
    );

    const alert = screen.getByRole("alert");
    expect(alert).toBeTruthy();
    expect(alert.textContent).toContain("Amount must be > 0");
  });
});
