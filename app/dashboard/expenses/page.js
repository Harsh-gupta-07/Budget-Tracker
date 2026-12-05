"use client";
import { useState } from "react";
import ExpenseList from "@/Components/ExpenseList";
import PageHeader, { MonthPicker } from "@/Components/PageHeader";
import ExpenseForm from "@/Components/modals/ExpenseForm";
import CategorySelect from "@/Components/ui/CategorySelect";
import { PlusIcon } from "@/Components/ui/Icons";
import { useBudget } from "@/app/context/BudgetContext";

export default function ExpensesPage() {
  const { categories } = useBudget();
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");

  return (
    <>
      <PageHeader title="Expenses">
        <MonthPicker />
        <button className="btn-accent-solid h-10" onClick={() => setAdding(true)}>
          <PlusIcon width={18} height={18} /> Add expense
        </button>
      </PageHeader>

      <div className="mb-4 flex flex-col gap-3 px-5 sm:flex-row lg:px-10">
        <label htmlFor="expense-search" className="sr-only">
          Search expenses
        </label>
        <input
          id="expense-search"
          type="search"
          placeholder="Search by description"
          className="field"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex gap-2 sm:w-72">
          <div className="flex-1">
            <CategorySelect categories={categories} value={categoryId} onChange={setCategoryId} />
          </div>
          {categoryId && (
            <button className="btn-quiet" onClick={() => setCategoryId("")}>
              Clear
            </button>
          )}
        </div>
      </div>

      <ExpenseList search={search} categoryId={categoryId} />
      {adding && <ExpenseForm onClose={() => setAdding(false)} />}
    </>
  );
}
