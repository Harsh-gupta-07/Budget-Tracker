"use client";
import { useBudget } from "@/app/context/BudgetContext";
import { formatMonth } from "@/lib/format";

export function MonthPicker() {
  const { month, setMonth, availableMonths } = useBudget();
  return (
    <div className="relative">
      <label htmlFor="month-picker" className="sr-only">
        Month
      </label>
      <select
        id="month-picker"
        value={month}
        onChange={(e) => setMonth(e.target.value)}
        className="field h-10 appearance-none py-0 pr-9"
      >
        {availableMonths.map((m) => (
          <option key={m} value={m}>
            {formatMonth(m)}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">▾</span>
    </div>
  );
}

export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-col gap-3 px-5 pb-4 pt-6 sm:flex-row sm:items-center sm:justify-between lg:px-10">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function SectionHeader({ title, action }) {
  return (
    <div className="flex items-center justify-between px-5 pb-3 pt-6 lg:px-10">
      <h2 className="text-lg font-semibold">{title}</h2>
      {action}
    </div>
  );
}
