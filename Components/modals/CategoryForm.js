"use client";
import { useState } from "react";
import Modal from "@/Components/ui/Modal";
import FormField from "@/Components/ui/FormField";
import IconPicker from "@/Components/ui/IconPicker";
import { useBudget } from "@/app/context/BudgetContext";
import { MAX_AMOUNT } from "@/lib/constants";

/** Add a category, or edit one when `category` is given. */
export default function CategoryForm({ category, onClose }) {
  const { addCategory, updateCategory, categories } = useBudget();
  const [name, setName] = useState(category?.name ?? "");
  const [budget, setBudget] = useState(category ? String(category.budget) : "");
  const [icon, setIcon] = useState(category?.icon ?? "basket");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    const trimmed = name.trim();
    const amount = Number(budget);
    if (trimmed.length < 2) next.name = "Use at least 2 characters.";
    else if (categories.some((c) => c.id !== category?.id && c.name.toLowerCase() === trimmed.toLowerCase()))
      next.name = "You already have a category with this name.";
    if (!budget || !Number.isFinite(amount) || amount <= 0 || amount > MAX_AMOUNT)
      next.budget = `Enter an amount above 0, up to ₹${MAX_AMOUNT.toLocaleString("en-IN")}.`;
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const data = { name: trimmed, budget: amount, icon };
      if (category) await updateCategory(category.id, data);
      else await addCategory(data);
      onClose();
    } catch (err) {
      setErrors({ form: err.message });
      setSaving(false);
    }
  };

  return (
    <Modal
      title={category ? "Edit category" : "Add category"}
      onClose={onClose}
      size="max-w-lg"
      footer={
        <>
          <button className="btn-quiet" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="btn-accent-solid" form="category-form" disabled={saving}>
            {saving ? <span className="loading loading-spinner loading-sm" /> : category ? "Save changes" : "Create category"}
          </button>
        </>
      }
    >
      <form id="category-form" onSubmit={submit} className="space-y-4" noValidate>
        <FormField label="Name" htmlFor="cat-name" error={errors.name}>
          <input
            id="cat-name"
            className={`field ${errors.name ? "field-error" : ""}`}
            placeholder="e.g. Groceries"
            maxLength={30}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
        </FormField>
        <FormField label="Monthly budget (₹)" htmlFor="cat-budget" error={errors.budget}>
          <input
            id="cat-budget"
            type="number"
            inputMode="decimal"
            min="1"
            step="0.01"
            className={`field ${errors.budget ? "field-error" : ""}`}
            placeholder="5000"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </FormField>
        <FormField label="Icon">
          <IconPicker value={icon} onChange={setIcon} />
        </FormField>
        {errors.form && <p className="text-sm text-red-400">{errors.form}</p>}
      </form>
    </Modal>
  );
}
