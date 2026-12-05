"use client";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useBudget } from "@/app/context/BudgetContext";
import { formatMoney } from "@/lib/format";

const COLORS = ["#459df5", "#f59e0b", "#10b981", "#ef4444", "#a855f7", "#ec4899", "#14b8a6", "#f97316", "#84cc16", "#6366f1"];

const tooltipProps = {
  formatter: (v) => formatMoney(v),
  contentStyle: { background: "#1c1e1f", border: "1px solid #2f3336", borderRadius: 8 },
  itemStyle: { color: "#ededed" },
};

function ChartCard({ title, children }) {
  return (
    <div className="tile flex flex-col p-5">
      <h2 className="mb-2 text-sm font-semibold text-zinc-300">{title}</h2>
      <div className="h-72 w-full">{children}</div>
    </div>
  );
}

function Empty() {
  return <div className="flex h-full items-center justify-center text-sm text-zinc-500">No spending this month yet</div>;
}

export default function PieCharts() {
  const { categories } = useBudget();
  const totalBudget = categories.reduce((s, c) => s + c.budget, 0);
  const totalSpent = categories.reduce((s, c) => s + c.spent, 0);

  const budgetData = [
    { name: "Spent", value: totalSpent },
    { name: totalSpent > totalBudget ? "Over budget" : "Remaining", value: Math.abs(totalBudget - totalSpent) },
  ];
  const categoryData = categories.filter((c) => c.spent > 0).map((c) => ({ name: c.name, value: c.spent }));

  return (
    <div className="grid grid-cols-1 gap-4 px-5 pt-4 lg:grid-cols-2 lg:px-10">
      <ChartCard title="Budget vs spending">
        {totalSpent === 0 ? (
          <Empty />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={budgetData} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="80%" paddingAngle={2} stroke="none">
                <Cell fill={COLORS[0]} />
                <Cell fill={totalSpent > totalBudget ? "#ef4444" : "#2f3336"} />
              </Pie>
              <Tooltip {...tooltipProps} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </ChartCard>
      <ChartCard title="Spending by category">
        {categoryData.length === 0 ? (
          <Empty />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="80%" paddingAngle={2} stroke="none">
                {categoryData.map((entry, i) => (
                  <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip {...tooltipProps} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </ChartCard>
    </div>
  );
}
