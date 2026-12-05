"use client";
import { useEffect, useMemo, useState } from "react";
import { useBudget } from "@/app/context/BudgetContext";
import { formatDate, formatMoney } from "@/lib/format";
import CategoryIcon from "./ui/CategoryIcon";
import ConfirmDialog from "./ui/ConfirmDialog";
import EmptyState from "./ui/EmptyState";
import { PencilIcon, TrashIcon } from "./ui/Icons";
import ExpenseForm from "./modals/ExpenseForm";

const PAGE_SIZE = 10;

export default function ExpenseList({ search = "", categoryId = "", limit }) {
  const { expenses, categoryById, deleteExpense } = useBudget();
  const [currentPage, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [adding, setAdding] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter(
      (e) => (!categoryId || e.categoryId === categoryId) && (!q || e.description.toLowerCase().includes(q)),
    );
  }, [expenses, search, categoryId]);

  // Go back to the first page whenever the filters change.
  useEffect(() => setPage(1), [search, categoryId]);

  const pageSize = limit ?? PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  // Deleting the last row of the last page (or switching month) must not strand us on an empty page.
  const page = Math.min(currentPage, totalPages);
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const total = filtered.reduce((s, e) => s + e.amount, 0);

  if (filtered.length === 0) {
    const filteredOut = expenses.length > 0;
    return (
      <div className="px-5 lg:px-10">
        <EmptyState
          title={filteredOut ? "No matching expenses" : "No expenses this month"}
          text={filteredOut ? "Try a different search or category." : "Add an expense to see it here."}
          action={
            !filteredOut && (
              <button className="btn-accent-solid" onClick={() => setAdding(true)}>
                Add expense
              </button>
            )
          }
        />
        {adding && <ExpenseForm onClose={() => setAdding(false)} />}
      </div>
    );
  }

  return (
    <div className="px-5 lg:px-10">
      <div className="tile overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-zinc-500">
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Description</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
              <th className="px-4 py-3 text-right font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => {
              const cat = categoryById.get(e.categoryId);
              return (
                <tr key={e.id} className="border-b border-line/60 last:border-0 hover:bg-raised/40">
                  <td className="whitespace-nowrap px-4 py-3 text-zinc-400">{formatDate(e.date)}</td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      {cat && <CategoryIcon icon={cat.icon} size={16} />}
                      {cat?.name ?? "Unknown"}
                    </span>
                  </td>
                  <td className="max-w-[16rem] truncate px-4 py-3 text-zinc-300">{e.description}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">{formatMoney(e.amount)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button className="btn btn-ghost btn-sm btn-square" onClick={() => setEditing(e)} aria-label="Edit expense">
                        <PencilIcon />
                      </button>
                      <button className="btn btn-ghost btn-sm btn-square text-red-400" onClick={() => setDeleting(e)} aria-label="Delete expense">
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {!limit && (
            <tfoot>
              <tr className="border-t border-line text-zinc-400">
                <td className="px-4 py-3" colSpan={3}>
                  {filtered.length} expense{filtered.length === 1 ? "" : "s"}
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-white">{formatMoney(total)}</td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {!limit && totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          <button className="btn-quiet py-1.5" onClick={() => setPage(page - 1)} disabled={page === 1}>
            Previous
          </button>
          <span className="text-zinc-400">
            Page {page} of {totalPages}
          </span>
          <button className="btn-quiet py-1.5" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
            Next
          </button>
        </div>
      )}

      {editing && <ExpenseForm expense={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete expense"
          confirmLabel="Delete expense"
          onClose={() => setDeleting(null)}
          onConfirm={() => deleteExpense(deleting.id)}
          message={
            <p>
              Delete <span className="font-semibold text-white">{deleting.description}</span> ({formatMoney(deleting.amount)} on{" "}
              {formatDate(deleting.date)})? This can&apos;t be undone.
            </p>
          }
        />
      )}
    </div>
  );
}
