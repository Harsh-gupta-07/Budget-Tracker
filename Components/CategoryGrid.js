"use client";
import { useState } from "react";
import { useBudget } from "@/app/context/BudgetContext";
import { formatMoney, percent } from "@/lib/format";
import CategoryIcon from "./ui/CategoryIcon";
import ConfirmDialog from "./ui/ConfirmDialog";
import EmptyState from "./ui/EmptyState";
import { PencilIcon, TrashIcon } from "./ui/Icons";
import CategoryForm from "./modals/CategoryForm";
import ExpenseForm from "./modals/ExpenseForm";

function CategoryCard({ category, canDelete, onEdit, onDelete, onAddExpense }) {
  const used = percent(category.spent, category.budget);
  const remaining = category.budget - category.spent;
  const over = remaining < 0;
  const barColor = over ? "bg-red-500" : used >= 80 ? "bg-amber-400" : "bg-accent";

  return (
    <div className={`tile p-5 ${over ? "border-red-500/60 bg-red-950/30" : ""}`}>
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-raised">
            <CategoryIcon icon={category.icon} size={20} />
          </span>
          <h3 className="truncate font-medium">{category.name}</h3>
        </div>
        <div className="flex shrink-0 gap-1">
          <button onClick={onEdit} className="btn btn-ghost btn-sm btn-square" aria-label={`Edit ${category.name}`}>
            <PencilIcon />
          </button>
          <button
            onClick={onDelete}
            disabled={!canDelete}
            title={canDelete ? undefined : "You need at least one category"}
            className="btn btn-ghost btn-sm btn-square text-red-400 disabled:bg-transparent"
            aria-label={`Delete ${category.name}`}
          >
            <TrashIcon />
          </button>
        </div>
      </div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-muted">
          {formatMoney(category.spent)} of {formatMoney(category.budget)}
        </span>
        <span className={`font-medium ${over ? "text-red-400" : "text-zinc-300"}`}>{used.toFixed(0)}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-raised" role="progressbar" aria-valuenow={Math.round(used)} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${Math.min(used, 100)}%` }} />
      </div>
      <div className="mt-3 flex justify-between text-xs">
        <span className={over ? "text-red-400" : "text-zinc-500"}>
          {over ? `${formatMoney(-remaining)} over` : `${formatMoney(remaining)} left`}
        </span>
        <button className="text-accent hover:underline" onClick={onAddExpense}>
          + Add expense
        </button>
      </div>
    </div>
  );
}

export default function CategoryGrid() {
  const { categories, deleteCategory } = useBudget();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [addingTo, setAddingTo] = useState(null);

  if (categories.length === 0) {
    return (
      <div className="px-5 lg:px-10">
        <EmptyState title="No categories yet" text="Create a category to start budgeting." />
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 px-5 md:grid-cols-2 xl:grid-cols-3 lg:px-10">
        {categories.map((cat) => (
          <CategoryCard
            key={cat.id}
            category={cat}
            canDelete={categories.length > 1}
            onEdit={() => setEditing(cat)}
            onDelete={() => setDeleting(cat)}
            onAddExpense={() => setAddingTo(cat)}
          />
        ))}
      </div>
      {editing && <CategoryForm category={editing} onClose={() => setEditing(null)} />}
      {addingTo && <ExpenseForm defaults={{ categoryId: addingTo.id }} onClose={() => setAddingTo(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete category"
          confirmLabel="Delete category"
          onClose={() => setDeleting(null)}
          onConfirm={() => deleteCategory(deleting.id)}
          message={
            <>
              <p>
                Delete <span className="font-semibold text-white">{deleting.name}</span>?
              </p>
              <p className="text-red-400">
                All expenses and reminders in this category, from every month, will be deleted too. This can&apos;t be undone.
              </p>
            </>
          }
        />
      )}
    </>
  );
}
