"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { currentMonthLocal } from "@/lib/format";

const BudgetContext = createContext(null);

export function useBudget() {
  const ctx = useContext(BudgetContext);
  if (!ctx) throw new Error("useBudget must be used inside <BudgetProvider>");
  return ctx;
}

export function BudgetProvider({ children }) {
  const [month, setMonth] = useState(currentMonthLocal);
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [expenseMonths, setExpenseMonths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadMonth = useCallback(async (m) => {
    const [c, e, months] = await Promise.all([
      api.get(`/categories?month=${m}`),
      api.get(`/expenses?month=${m}`),
      api.get("/expenses/months"),
    ]);
    setCategories(c.categories);
    setExpenses(e.expenses);
    setExpenseMonths(months.months);
  }, []);

  const loadReminders = useCallback(async () => {
    const r = await api.get("/reminders");
    setReminders(r.reminders);
  }, []);

  const refresh = useCallback(async () => {
    try {
      await Promise.all([loadMonth(month), loadReminders()]);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [month, loadMonth, loadReminders]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Every mutation goes to the API first, then reloads the affected data, so the
  // UI always shows what the server stored (spent totals are computed there).
  const reloadMonth = useCallback(() => loadMonth(month), [month, loadMonth]);

  const actions = useMemo(
    () => ({
      addCategory: async (data) => {
        await api.post("/categories", data);
        await reloadMonth();
      },
      updateCategory: async (id, data) => {
        await api.patch(`/categories/${id}`, data);
        await reloadMonth();
      },
      deleteCategory: async (id) => {
        await api.del(`/categories/${id}`);
        await Promise.all([reloadMonth(), loadReminders()]);
      },
      addExpense: async (data) => {
        await api.post("/expenses", data);
        // Show the month the expense landed in, so it never seems to vanish.
        const target = data.date.slice(0, 7);
        if (target !== month) setMonth(target);
        else await reloadMonth();
      },
      updateExpense: async (id, data) => {
        await api.patch(`/expenses/${id}`, data);
        await reloadMonth();
      },
      deleteExpense: async (id) => {
        await api.del(`/expenses/${id}`);
        await reloadMonth();
      },
      addReminder: async (data) => {
        await api.post("/reminders", data);
        await loadReminders();
      },
      updateReminder: async (id, data) => {
        await api.patch(`/reminders/${id}`, data);
        await loadReminders();
      },
      deleteReminder: async (id) => {
        await api.del(`/reminders/${id}`);
        await loadReminders();
      },
      payReminder: async (id, date) => {
        await api.post(`/reminders/${id}/pay`, date ? { date } : {});
        await Promise.all([reloadMonth(), loadReminders()]);
      },
    }),
    [month, reloadMonth, loadReminders],
  );

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  // The month picker offers every month with data plus the current one.
  const availableMonths = useMemo(() => {
    const set = new Set([currentMonthLocal(), month, ...expenseMonths]);
    return [...set].sort().reverse();
  }, [expenseMonths, month]);

  const value = useMemo(
    () => ({
      month,
      setMonth,
      availableMonths,
      categories,
      categoryById,
      expenses,
      reminders,
      loading,
      error,
      refresh,
      ...actions,
    }),
    [month, availableMonths, categories, categoryById, expenses, reminders, loading, error, refresh, actions],
  );

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
}
