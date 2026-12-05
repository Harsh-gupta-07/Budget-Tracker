"use client";
import { useState } from "react";
import Reminders from "@/Components/Reminders";
import PageHeader from "@/Components/PageHeader";
import ReminderForm from "@/Components/modals/ReminderForm";
import { PlusIcon } from "@/Components/ui/Icons";

export default function RemindersPage() {
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader title="Reminders" subtitle="Bills and payments, soonest first. Mark one paid to log it as an expense.">
        <button className="btn-accent-solid h-10" onClick={() => setAdding(true)}>
          <PlusIcon width={18} height={18} /> Add reminder
        </button>
      </PageHeader>
      <Reminders />
      {adding && <ReminderForm onClose={() => setAdding(false)} />}
    </>
  );
}
