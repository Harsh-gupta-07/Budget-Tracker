"use client";
import { useState } from "react";
import CategoryGrid from "@/Components/CategoryGrid";
import PageHeader, { MonthPicker } from "@/Components/PageHeader";
import CategoryForm from "@/Components/modals/CategoryForm";
import { PlusIcon } from "@/Components/ui/Icons";

export default function CategoriesPage() {
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader title="Budget categories" subtitle="Monthly budgets and what you've spent against them">
        <MonthPicker />
        <button className="btn-accent-solid h-10" onClick={() => setAdding(true)}>
          <PlusIcon width={18} height={18} /> Add category
        </button>
      </PageHeader>
      <CategoryGrid />
      {adding && <CategoryForm onClose={() => setAdding(false)} />}
    </>
  );
}
