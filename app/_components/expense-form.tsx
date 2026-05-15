"use client";

import { useActionState, useRef } from "react";
import { useFormStatus } from "react-dom";

type ActionResult = { ok: true } | { ok: false; error: string };

const initialState: ActionResult = { ok: true };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      {pending ? "Adding…" : "Add expense"}
    </button>
  );
}

interface ExpenseFormProps {
  action: (prevState: unknown, formData: FormData) => Promise<ActionResult>;
  initialState?: ActionResult;
}

export function ExpenseForm({
  action,
  initialState: externalInitialState,
}: ExpenseFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction] = useActionState(
    async (prevState: unknown, formData: FormData): Promise<ActionResult> => {
      const result = await action(prevState, formData);
      if (result.ok) {
        formRef.current?.reset();
      }
      return result;
    },
    externalInitialState ?? initialState
  );

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-5"
      noValidate
    >
      {!state.ok && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="amount"
          className="block text-sm font-medium text-slate-700"
        >
          Amount
        </label>
        <input
          id="amount"
          name="amount"
          type="number"
          step="0.01"
          min="0.01"
          required
          placeholder="0.00"
          className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 tabular-nums font-mono"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="category"
          className="block text-sm font-medium text-slate-700"
        >
          Category
        </label>
        <input
          id="category"
          name="category"
          type="text"
          required
          maxLength={80}
          placeholder="e.g. Coffee, Groceries"
          className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="note"
          className="block text-sm font-medium text-slate-700"
        >
          Note
          <span className="ml-1 text-slate-400 font-normal">(optional)</span>
        </label>
        <input
          id="note"
          name="note"
          type="text"
          maxLength={200}
          placeholder="Any extra detail…"
          className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      <SubmitButton />
    </form>
  );
}
