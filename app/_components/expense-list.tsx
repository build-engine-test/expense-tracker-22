import { deleteExpense } from "@/app/_actions/delete-expense";
import { formatUSD, formatDateTime } from "@/lib/format";
import type { Expense } from "@/lib/db/schema";

interface ExpenseListProps {
  expenses: Expense[];
}

interface DeleteFormProps {
  id: number;
}

function DeleteForm({ id }: DeleteFormProps) {
  async function handleDelete() {
    "use server";
    await deleteExpense(id);
  }

  return (
    <form action={handleDelete}>
      <button
        type="submit"
        className="inline-flex items-center rounded-md border border-destructive/40 bg-destructive/5 px-3 py-1.5 text-sm font-medium text-rose-600 transition-colors hover:bg-destructive/10"
      >
        Delete
      </button>
    </form>
  );
}

export function ExpenseList({ expenses }: ExpenseListProps) {
  return (
    <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/30">
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Amount
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Category
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Note
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Date
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {expenses.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                className="px-4 py-10 text-center text-muted-foreground"
              >
                No expenses yet
              </td>
            </tr>
          ) : (
            expenses.map((row) => (
              <tr
                key={String(row.id)}
                className="border-b last:border-0 hover:bg-muted/40 transition-colors"
              >
                <td className="px-4 py-3 tabular-nums font-mono font-medium">
                  {formatUSD(Number(row.amount))}
                </td>
                <td className="px-4 py-3">{row.category}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {row.note ?? "—"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDateTime(row.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <DeleteForm id={Number(row.id)} />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
