"use client";
import Link from "next/link";
import { useBudget } from "@/app/context/BudgetContext";
import { currentMonthLocal, formatMoney, formatMonth, percent } from "@/lib/format";

function StatCard({ label, value, foot, tone = "default" }) {
  const toneClass = tone === "danger" ? "text-red-400" : tone === "good" ? "text-emerald-400" : "text-white";
  return (
    <div className="tile p-4 sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className={`mt-2 truncate font-mono text-lg font-semibold sm:text-2xl tabular-nums ${toneClass}`}>{value}</p>
      <div className="mt-3 text-xs text-zinc-500">{foot}</div>
    </div>
  );
}

export default function DashboardCards() {
  const { categories, month } = useBudget();
  const isCurrent = month === currentMonthLocal();
  const totalBudget = categories.reduce((s, c) => s + c.budget, 0);
  const totalSpent = categories.reduce((s, c) => s + c.spent, 0);
  const remaining = totalBudget - totalSpent;
  const overBudget = categories.filter((c) => c.spent > c.budget).length;

  return (
    <div className="grid grid-cols-2 gap-3 px-5 sm:gap-4 lg:grid-cols-4 lg:px-10">
      <StatCard label="Total budget" value={formatMoney(totalBudget)} foot="Sum of all category budgets" />
      <StatCard
        label={isCurrent ? "Spent this month" : `Spent in ${formatMonth(month, { month: "long" })}`}
        value={formatMoney(totalSpent)}
        foot={`${percent(totalSpent, totalBudget).toFixed(1)}% of budget`}
      />
      <StatCard
        label={remaining < 0 ? "Over budget by" : "Remaining"}
        value={formatMoney(Math.abs(remaining))}
        tone={remaining < 0 ? "danger" : "good"}
        foot={remaining < 0 ? "Spending is above your total budget" : `${percent(remaining, totalBudget).toFixed(1)}% left`}
      />
      <StatCard
        label="Categories"
        value={categories.length}
        tone={overBudget ? "danger" : "default"}
        foot={
          <span className="flex justify-between">
            <span>{overBudget ? `${overBudget} over budget` : "All within budget"}</span>
            <Link href="/dashboard/categories" className="text-accent hover:underline">
              Manage
            </Link>
          </span>
        }
      />
    </div>
  );
}
