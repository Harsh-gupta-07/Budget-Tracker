import { fromDbDate } from "./dates.js";

const num = (d) => (d == null ? 0 : Number(d.toString()));

export const user = (u) => ({ id: u.id, email: u.email, isDemo: u.isDemo, onboarded: u.onboarded });

export const category = (c, spent = 0) => ({
  id: c.id,
  name: c.name,
  icon: c.icon,
  budget: num(c.budget),
  spent: num(spent),
});

export const expense = (e) => ({
  id: e.id,
  categoryId: e.categoryId,
  amount: num(e.amount),
  description: e.description,
  date: fromDbDate(e.date),
});

export const reminder = (r) => ({
  id: r.id,
  categoryId: r.categoryId,
  title: r.title,
  amount: num(r.amount),
  dueDate: fromDbDate(r.dueDate),
  repeat: r.repeat,
});
