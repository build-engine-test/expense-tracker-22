import { listExpenses, getTotal } from "@/lib/expenses/queries";
import { formatUSD } from "@/lib/format";
import { ExpenseForm } from "@/app/_components/expense-form";
import { ExpenseList } from "@/app/_components/expense-list";
import { addExpense } from "@/app/_actions/add-expense";

export default async function Home(): Promise<React.ReactElement> {
  const [expenses, total] = await Promise.all([listExpenses(), getTotal()]);

  return (
    <main className="min-h-screen bg-background py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Expense Tracker
          </h1>
          <p className="mt-1 text-base text-muted-foreground">
            Log your day-to-day spending and see a running total.
          </p>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="text-xl font-medium text-foreground mb-5">
            Add an expense
          </h2>
          <ExpenseForm action={addExpense} />
        </div>

        <p
          data-testid="total"
          className="text-base font-medium text-emerald-700 tabular-nums font-mono"
        >
          {`Total spent: ${formatUSD(total)}`}
        </p>

        <ExpenseList expenses={expenses} />
      </div>
    </main>
  );
}
