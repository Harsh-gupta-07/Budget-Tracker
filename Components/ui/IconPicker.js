"use client";
import { ICONS } from "@/lib/constants";
import CategoryIcon from "./CategoryIcon";

export default function IconPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-5 gap-2 rounded-lg border border-line bg-surface p-3 sm:grid-cols-10">
      {ICONS.map((icon) => (
        <button
          key={icon}
          type="button"
          onClick={() => onChange(icon)}
          aria-label={icon}
          aria-pressed={value === icon}
          className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
            value === icon ? "bg-accent/20 ring-2 ring-accent" : "hover:bg-raised"
          }`}
        >
          <CategoryIcon icon={icon} size={20} />
        </button>
      ))}
    </div>
  );
}
