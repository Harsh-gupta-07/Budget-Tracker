"use client";
import { useState } from "react";
import Modal from "@/Components/ui/Modal";
import FormField from "@/Components/ui/FormField";
import CategorySelect from "@/Components/ui/CategorySelect";
import { useBudget } from "@/app/context/BudgetContext";
import { MAX_AMOUNT } from "@/lib/constants";
import { REPEAT_LABELS, todayLocal } from "@/lib/format";

/** Add a reminder, or edit one when `reminder` is given. */
export default function ReminderForm({ reminder, onClose }) {
  const { categories, addReminder, updateReminder } = useBudget();
  const [title, setTitle] = useState(reminder?.title ?? "");
  const [amount, setAmount] = useState(reminder ? String(reminder.amount) : "");
  const [dueDate, setDueDate] = useState(reminder?.dueDate ?? "");
  const [categoryId, setCategoryId] = useState(reminder?.categoryId ?? "");
  const [repeat, setRepeat] = useState(reminder?.repeat ?? "MONTHLY");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    const value = Number(amount);
    if (title.trim().length < 2) next.title = "Use at least 2 characters.";
    if (!amount || !Number.isFinite(value) || value <= 0 || value > MAX_AMOUNT)
      next.amount = `Enter an amount above 0, up to ₹${MAX_AMOUNT.toLocaleString("en-IN")}.`;
    if (!dueDate) next.dueDate = "Pick a due date.";
    // A new reminder in the past makes no sense; an existing one may be overdue.
    else if (!reminder && dueDate < todayLocal()) next.dueDate = "Pick today or a later date.";
    if (!categoryId) next.categoryId = "Pick a category.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const data = { title: title.trim(), amount: value, dueDate, categoryId, repeat };
      if (reminder) await updateReminder(reminder.id, data);
      else await addReminder(data);
      onClose();
    } catch (err) {
      setErrors({ form: err.message });
      setSaving(false);
    }
  };

  return (
    <Modal
      title={reminder ? "Edit reminder" : "Add reminder"}
      onClose={onClose}
      footer={
        <>
          <button className="btn-quiet" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="btn-accent-solid" form="reminder-form" disabled={saving}>
            {saving ? <span className="loading loading-spinner loading-sm" /> : "Save reminder"}
          </button>
        </>
      }
    >
      <form id="reminder-form" onSubmit={submit} className="space-y-4" noValidate>
        <FormField label="Name" htmlFor="rem-title" error={errors.title}>
          <input
            id="rem-title"
            className={`field ${errors.title ? "field-error" : ""}`}
            placeholder="e.g. Rent"
            maxLength={40}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </FormField>
        <FormField label="Amount (₹)" htmlFor="rem-amount" error={errors.amount}>
          <input
            id="rem-amount"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            className={`field ${errors.amount ? "field-error" : ""}`}
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </FormField>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Due date" htmlFor="rem-date" error={errors.dueDate}>
            <input
              id="rem-date"
              type="date"
              min={reminder ? undefined : todayLocal()}
              className={`field ${errors.dueDate ? "field-error" : ""}`}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </FormField>
          <FormField label="Repeats" htmlFor="rem-repeat">
            <select id="rem-repeat" className="field" value={repeat} onChange={(e) => setRepeat(e.target.value)}>
              {Object.entries(REPEAT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        <FormField label="Category" htmlFor="rem-category" error={errors.categoryId}>
          <CategorySelect id="rem-category" categories={categories} value={categoryId} onChange={setCategoryId} error={errors.categoryId} />
        </FormField>
        {errors.form && <p className="text-sm text-red-400">{errors.form}</p>}
      </form>
    </Modal>
  );
}
