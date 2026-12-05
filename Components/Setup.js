"use client";
import { useState } from "react";
import CategoryIcon from "./ui/CategoryIcon";
import IconPicker from "./ui/IconPicker";
import { TrashIcon, PlusIcon } from "./ui/Icons";
import { MAX_AMOUNT } from "@/lib/constants";
import { formatMoney } from "@/lib/format";

export const STARTER_CATEGORIES = [
  { name: "Groceries", icon: "basket", budget: "" },
  { name: "Utilities", icon: "bulb", budget: "" },
  { name: "Transportation", icon: "car", budget: "" },
  { name: "Dining Out", icon: "fork-knife", budget: "" },
  { name: "Entertainment", icon: "play", budget: "" },
  { name: "Shopping", icon: "bag", budget: "" },
];

export function validateSetup(rows) {
  if (rows.length === 0) return "Add at least one category.";
  const names = new Set();
  for (const r of rows) {
    const name = r.name.trim();
    if (name.length < 2) return "Every category needs a name of at least 2 characters.";
    if (names.has(name.toLowerCase())) return `"${name}" appears twice. Category names must be unique.`;
    names.add(name.toLowerCase());
    const n = Number(r.budget);
    if (r.budget === "" || !Number.isFinite(n) || n <= 0 || n > MAX_AMOUNT)
      return `Set a budget above 0, up to ₹${MAX_AMOUNT.toLocaleString("en-IN")}, for ${name}.`;
  }
  return null;
}

export default function Setup({ rows, setRows, error }) {
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("dots");
  const [showAdd, setShowAdd] = useState(false);

  const total = rows.reduce((s, r) => s + (Number(r.budget) || 0), 0);
  const update = (i, patch) => setRows((prev) => prev.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const remove = (i) => setRows((prev) => prev.filter((_, j) => j !== i));
  const add = () => {
    if (newName.trim().length < 2) return;
    setRows((prev) => [...prev, { name: newName.trim(), icon: newIcon, budget: "" }]);
    setNewName("");
    setShowAdd(false);
  };

  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-semibold">Set your monthly budget</h2>
        <p className="mt-1 text-sm text-muted">Give each category a monthly limit. Remove the ones you don&apos;t need, or add your own.</p>
      </div>

      <div className="mb-5 flex items-center justify-between rounded-lg border border-line bg-surface px-4 py-3">
        <span className="text-sm text-muted">Total monthly budget</span>
        <span className="font-mono text-lg font-semibold tabular-nums">{formatMoney(total)}</span>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-sm text-red-300" role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {rows.map((row, i) => (
          <div key={i} className="tile flex items-center gap-3 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-raised">
              <CategoryIcon icon={row.icon} size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <label htmlFor={`budget-${i}`} className="block truncate text-sm font-medium">
                {row.name}
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-500">₹</span>
                <input
                  id={`budget-${i}`}
                  type="number"
                  inputMode="decimal"
                  min="1"
                  step="0.01"
                  placeholder="5000"
                  className="field py-1.5 pl-7"
                  value={row.budget}
                  onChange={(e) => update(i, { budget: e.target.value })}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => remove(i)}
              disabled={rows.length <= 1}
              className="btn btn-ghost btn-sm btn-square text-red-400 disabled:bg-transparent"
              aria-label={`Remove ${row.name}`}
            >
              <TrashIcon />
            </button>
          </div>
        ))}
      </div>

      {showAdd ? (
        <div className="tile mt-4 space-y-3 p-4">
          <input
            className="field"
            placeholder="Category name, e.g. Rent"
            maxLength={30}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
            autoFocus
          />
          <IconPicker value={newIcon} onChange={setNewIcon} />
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-quiet" onClick={() => setShowAdd(false)}>
              Cancel
            </button>
            <button type="button" className="btn-accent-solid" onClick={add} disabled={newName.trim().length < 2}>
              Add category
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="mt-4 flex items-center gap-1 text-sm text-accent hover:underline" onClick={() => setShowAdd(true)}>
          <PlusIcon width={16} height={16} /> Add a custom category
        </button>
      )}
    </div>
  );
}
