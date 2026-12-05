"use client";
import { useState } from "react";
import { useBudget } from "@/app/context/BudgetContext";
import { daysUntil, dueLabel, formatDate, formatMoney, REPEAT_LABELS } from "@/lib/format";
import ConfirmDialog from "./ui/ConfirmDialog";
import EmptyState from "./ui/EmptyState";
import { BellIcon, CheckIcon, PencilIcon, TrashIcon } from "./ui/Icons";
import ReminderForm from "./modals/ReminderForm";

function ReminderCard({ reminder, category, onPay, onEdit, onDelete }) {
  const days = daysUntil(reminder.dueDate);
  const tone = days < 0 ? "overdue" : days <= 5 ? "soon" : "later";
  const styles = {
    overdue: "border-red-500/60 bg-red-950/30",
    soon: "border-amber-400/50 bg-amber-950/20",
    later: "",
  };
  const labelColor = { overdue: "text-red-400", soon: "text-amber-300", later: "text-zinc-400" };

  return (
    <div className={`tile flex flex-col p-5 ${styles[tone]}`}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <BellIcon className="shrink-0 text-accent" width={18} height={18} />
          <h3 className="truncate font-medium">{reminder.title}</h3>
        </div>
        <span className="shrink-0 rounded-full bg-raised px-2 py-0.5 text-xs text-accent">{category?.name ?? "Unknown"}</span>
      </div>
      <p className={`text-sm font-medium ${labelColor[tone]}`}>{dueLabel(reminder.dueDate)}</p>
      <p className="text-xs text-zinc-500">
        {formatDate(reminder.dueDate)} · {REPEAT_LABELS[reminder.repeat]}
      </p>
      <div className="mt-4 flex items-center justify-between">
        <span className="font-mono text-lg font-semibold tabular-nums">{formatMoney(reminder.amount)}</span>
        <div className="flex gap-1">
          <button className="btn btn-ghost btn-sm gap-1 text-emerald-400" onClick={onPay} title="Record this payment as an expense">
            <CheckIcon /> Paid
          </button>
          <button className="btn btn-ghost btn-sm btn-square" onClick={onEdit} aria-label={`Edit ${reminder.title}`}>
            <PencilIcon />
          </button>
          <button className="btn btn-ghost btn-sm btn-square text-red-400" onClick={onDelete} aria-label={`Delete ${reminder.title}`}>
            <TrashIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Reminders({ limit }) {
  const { reminders, categoryById, payReminder, deleteReminder } = useBudget();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [paying, setPaying] = useState(null);
  const [adding, setAdding] = useState(false);

  const shown = limit ? reminders.slice(0, limit) : reminders;

  return (
    <div className="px-5 lg:px-10">
      {shown.length === 0 ? (
        <EmptyState
          title="No reminders"
          text="Add your recurring bills so you never miss a due date."
          action={
            <button className="btn-accent-solid" onClick={() => setAdding(true)}>
              Add reminder
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((r) => (
            <ReminderCard
              key={r.id}
              reminder={r}
              category={categoryById.get(r.categoryId)}
              onPay={() => setPaying(r)}
              onEdit={() => setEditing(r)}
              onDelete={() => setDeleting(r)}
            />
          ))}
        </div>
      )}

      {adding && <ReminderForm onClose={() => setAdding(false)} />}
      {editing && <ReminderForm reminder={editing} onClose={() => setEditing(null)} />}
      {paying && (
        <ConfirmDialog
          title="Mark as paid"
          confirmLabel="Record payment"
          onClose={() => setPaying(null)}
          onConfirm={() => payReminder(paying.id)}
          message={
            <>
              <p>
                Record <span className="font-semibold text-white">{paying.title}</span> ({formatMoney(paying.amount)}) as an expense dated
                today?
              </p>
              <p className="text-zinc-400">
                {paying.repeat === "NONE"
                  ? "This one-time reminder will be removed."
                  : `The reminder will move to its next ${REPEAT_LABELS[paying.repeat].toLowerCase()} due date.`}
              </p>
            </>
          }
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete reminder"
          confirmLabel="Delete reminder"
          onClose={() => setDeleting(null)}
          onConfirm={() => deleteReminder(deleting.id)}
          message={
            <p>
              Delete the reminder <span className="font-semibold text-white">{deleting.title}</span>? This can&apos;t be undone.
            </p>
          }
        />
      )}
    </div>
  );
}
