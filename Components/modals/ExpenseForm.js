"use client";
import { useState } from "react";
import Modal from "@/Components/ui/Modal";
import FormField from "@/Components/ui/FormField";
import CategorySelect from "@/Components/ui/CategorySelect";
import { useBudget } from "@/app/context/BudgetContext";
import { MAX_AMOUNT } from "@/lib/constants";
import { todayLocal } from "@/lib/format";

/** Add an expense, or edit one when `expense` is given. `defaults` pre-fills a new one. */
export default function ExpenseForm({ expense, defaults = {}, onClose }) {
  const { categories, addExpense, updateExpense } = useBudget();
  const initial = expense ?? defaults;
  const [amount, setAmount] = useState(initial.amount != null ? String(initial.amount) : "");
  const [categoryId, setCategoryId] = useState(initial.categoryId ?? "");
  const [description, setDescription] = useState(initial.description ?? "");
  const [date, setDate] = useState(initial.date ?? todayLocal());
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const today = todayLocal();

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    const value = Number(amount);
    if (!amount || !Number.isFinite(value) || value <= 0 || value > MAX_AMOUNT)
      next.amount = `Enter an amount above 0, up to ₹${MAX_AMOUNT.toLocaleString("en-IN")}.`;
    if (!categoryId) next.categoryId = "Pick a category.";
    if (!description.trim()) next.description = "Add a short description.";
    if (!date) next.date = "Pick a date.";
    else if (date > today) next.date = "Expenses can't be in the future.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const data = { amount: value, categoryId, description: description.trim(), date };
      if (expense) await updateExpense(expense.id, data);
      else await addExpense(data);
      onClose();
    } catch (err) {
      setErrors({ form: err.message });
      setSaving(false);
    }
  };

  return (
    <Modal
      title={expense ? "Edit expense" : "Add expense"}
      onClose={onClose}
      footer={
        <>
          <button className="btn-quiet" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="btn-accent-solid" form="expense-form" disabled={saving}>
            {saving ? <span className="loading loading-spinner loading-sm" /> : "Save expense"}
          </button>
        </>
      }
    >
      <form id="expense-form" onSubmit={submit} className="space-y-4" noValidate>
        <FormField label="Amount (₹)" htmlFor="exp-amount" error={errors.amount}>
          <input
            id="exp-amount"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            className={`field ${errors.amount ? "field-error" : ""}`}
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
          />
        </FormField>
        <FormField label="Category" htmlFor="exp-category" error={errors.categoryId}>
          <CategorySelect id="exp-category" categories={categories} value={categoryId} onChange={setCategoryId} error={errors.categoryId} />
        </FormField>
        <FormField label="Description" htmlFor="exp-desc" error={errors.description}>
          <input
            id="exp-desc"
            className={`field ${errors.description ? "field-error" : ""}`}
            placeholder="What was it for?"
            maxLength={80}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </FormField>
        <FormField label="Date" htmlFor="exp-date" error={errors.date}>
          <input
            id="exp-date"
            type="date"
            max={today}
            className={`field ${errors.date ? "field-error" : ""}`}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </FormField>
        {errors.form && <p className="text-sm text-red-400">{errors.form}</p>}
      </form>
    </Modal>
  );
}
