"use client";
import CategoryIcon from "./CategoryIcon";

/** Category picker that stores the category id (never an array index). */
export default function CategorySelect({ id, categories, value, onChange, error }) {
  const selected = categories.find((c) => c.id === value);
  return (
    <div className="relative">
      {selected && (
        <CategoryIcon icon={selected.icon} size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
      )}
      <select
        id={id}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className={`field appearance-none pr-9 ${selected ? "pl-10" : ""} ${error ? "field-error" : ""}`}
      >
        <option value="" disabled>
          Select a category
        </option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">▾</span>
    </div>
  );
}
