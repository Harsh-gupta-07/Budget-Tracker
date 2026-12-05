"use client";
import { useState } from "react";
import Link from "next/link";
import DashboardCards from "@/Components/DashboardCards";
import PieCharts from "@/Components/PieCharts";
import CategoryGrid from "@/Components/CategoryGrid";
import ExpenseList from "@/Components/ExpenseList";
import Reminders from "@/Components/Reminders";
import PageHeader, { MonthPicker, SectionHeader } from "@/Components/PageHeader";
import ExpenseForm from "@/Components/modals/ExpenseForm";
import CategoryForm from "@/Components/modals/CategoryForm";
import { PlusIcon } from "@/Components/ui/Icons";
import { useBudget } from "../context/BudgetContext";
import { formatMonth } from "@/lib/format";

const LinkAction = ({ onClick, href, children }) =>
  href ? (
    <Link href={href} className="text-sm text-accent hover:underline">
      {children}
    </Link>
  ) : (
    <button onClick={onClick} className="flex items-center gap-1 text-sm text-accent hover:underline">
      <PlusIcon width={16} height={16} />
      {children}
    </button>
  );

export default function DashboardPage() {
  const { month } = useBudget();
  const [modal, setModal] = useState(null);
  const close = () => setModal(null);

  return (
    <>
      <PageHeader title="Dashboard" subtitle={formatMonth(month)}>
        <MonthPicker />
        <button className="btn-accent-solid h-10" onClick={() => setModal("expense")}>
          <PlusIcon width={18} height={18} /> Add expense
        </button>
      </PageHeader>

      <DashboardCards />
      <PieCharts />

      <SectionHeader title="Budget categories" action={<LinkAction onClick={() => setModal("category")}>Add category</LinkAction>} />
      <CategoryGrid />

      <SectionHeader title="Recent expenses" action={<LinkAction href="/dashboard/expenses">View all →</LinkAction>} />
      <ExpenseList limit={5} />

      <SectionHeader title="Upcoming reminders" action={<LinkAction href="/dashboard/reminders">View all →</LinkAction>} />
      <Reminders limit={3} />

      {modal === "expense" && <ExpenseForm onClose={close} />}
      {modal === "category" && <CategoryForm onClose={close} />}
    </>
  );
}
