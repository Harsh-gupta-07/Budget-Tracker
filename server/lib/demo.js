import crypto from "node:crypto";
import { prisma } from "../db.js";
import { DEMO_TTL_MS } from "./session.js";
import { toDbDate, addDays, addMonths, todayIso } from "./dates.js";

const CATEGORIES = [
  { name: "Groceries", icon: "basket", budget: 9000 },
  { name: "Utilities", icon: "bulb", budget: 4500 },
  { name: "Transportation", icon: "car", budget: 3500 },
  { name: "Dining Out", icon: "fork-knife", budget: 5000 },
  { name: "Entertainment", icon: "play", budget: 2500 },
  { name: "Shopping", icon: "bag", budget: 6000 },
];

const EXPENSE_TEMPLATES = {
  Groceries: [["Weekly groceries", 900, 2200], ["Fruits & vegetables", 250, 700], ["Milk & bread", 80, 250]],
  Utilities: [["Electricity bill", 1400, 2400], ["Mobile recharge", 299, 719], ["Broadband", 799, 999]],
  Transportation: [["Fuel", 600, 1800], ["Metro card top-up", 300, 500], ["Cab ride", 150, 550]],
  "Dining Out": [["Dinner with friends", 900, 2600], ["Coffee", 120, 320], ["Lunch", 250, 650]],
  Entertainment: [["Movie tickets", 400, 900], ["Streaming subscription", 199, 649], ["Concert", 900, 1800]],
  Shopping: [["Clothes", 900, 3200], ["Shoes", 1500, 3800], ["Home supplies", 300, 1200]],
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const between = (min, max) => Math.round(min + Math.random() * (max - min));

/** Removes demo accounts older than their session lifetime. */
export async function purgeExpiredDemos() {
  const cutoff = new Date(Date.now() - DEMO_TTL_MS);
  await prisma.user.deleteMany({ where: { isDemo: true, createdAt: { lt: cutoff } } });
}

/** Creates a fresh, private demo account filled with three months of sample data. */
export async function createDemoUser() {
  await purgeExpiredDemos();

  const today = toDbDate(todayIso());
  const email = `demo-${crypto.randomBytes(6).toString("hex")}@demo.budgettracker.local`;

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({ data: { email, isDemo: true, onboarded: true } });
    await tx.category.createMany({ data: CATEGORIES.map((c) => ({ ...c, userId: user.id })) });
    const categories = await tx.category.findMany({ where: { userId: user.id } });
    const byName = Object.fromEntries(categories.map((c) => [c.name, c]));

    const expenses = [];
    for (let back = 2; back >= 0; back--) {
      const monthStart = addMonths(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)), -back);
      const lastDay = back === 0 ? today.getUTCDate() : new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0)).getUTCDate();
      // Fewer entries for the (partial) current month.
      const count = back === 0 ? Math.max(4, Math.round(lastDay * 0.8)) : between(22, 30);
      for (let i = 0; i < count; i++) {
        const cat = pick(categories);
        const [description, min, max] = pick(EXPENSE_TEMPLATES[cat.name]);
        expenses.push({
          userId: user.id,
          categoryId: cat.id,
          description,
          amount: between(min, max),
          date: addDays(monthStart, between(0, lastDay - 1)),
        });
      }
    }
    await tx.expense.createMany({ data: expenses });

    await tx.reminder.createMany({
      data: [
        { title: "Electricity bill", categoryId: byName.Utilities.id, amount: 1850, dueDate: addDays(today, 3), repeat: "MONTHLY" },
        { title: "Netflix", categoryId: byName.Entertainment.id, amount: 649, dueDate: addDays(today, 9), repeat: "MONTHLY" },
        { title: "Car insurance", categoryId: byName.Transportation.id, amount: 12500, dueDate: addDays(today, 24), repeat: "YEARLY" },
        { title: "Gym membership", categoryId: byName.Shopping.id, amount: 1500, dueDate: addDays(today, -2), repeat: "NONE" },
      ].map((r) => ({ ...r, userId: user.id })),
    });

    return user;
  });
}
