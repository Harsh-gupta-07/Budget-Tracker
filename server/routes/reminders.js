import { Router } from "express";
import { prisma } from "../db.js";
import { notFound } from "../lib/http.js";
import { toDbDate, todayIso, nextOccurrence } from "../lib/dates.js";
import { assertCategoryOwned } from "./expenses.js";
import * as schemas from "../lib/schemas.js";
import * as serialize from "../lib/serialize.js";

const router = Router();

async function findOwned(userId, id) {
  const reminder = await prisma.reminder.findFirst({ where: { id, userId } });
  if (!reminder) throw notFound("Reminder");
  return reminder;
}

router.get("/", async (req, res) => {
  const reminders = await prisma.reminder.findMany({
    where: { userId: req.user.id },
    orderBy: { dueDate: "asc" },
  });
  res.json({ reminders: reminders.map(serialize.reminder) });
});

router.post("/", async (req, res) => {
  const data = schemas.reminderCreate.parse(req.body);
  await assertCategoryOwned(req.user.id, data.categoryId);
  const reminder = await prisma.reminder.create({
    data: { ...data, dueDate: toDbDate(data.dueDate), userId: req.user.id },
  });
  res.status(201).json({ reminder: serialize.reminder(reminder) });
});

router.patch("/:id", async (req, res) => {
  const data = schemas.reminderUpdate.parse(req.body);
  await findOwned(req.user.id, req.params.id);
  if (data.categoryId) await assertCategoryOwned(req.user.id, data.categoryId);
  if (data.dueDate) data.dueDate = toDbDate(data.dueDate);
  const reminder = await prisma.reminder.update({ where: { id: req.params.id }, data });
  res.json({ reminder: serialize.reminder(reminder) });
});

router.delete("/:id", async (req, res) => {
  await findOwned(req.user.id, req.params.id);
  await prisma.reminder.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

// Records the payment as an expense. A repeating reminder moves to its next
// due date; a one-off reminder is removed.
router.post("/:id/pay", async (req, res) => {
  const { date } = schemas.reminderPay.parse(req.body ?? {});
  const reminder = await findOwned(req.user.id, req.params.id);
  const next = nextOccurrence(reminder.dueDate, reminder.repeat);

  const [expense, updated] = await prisma.$transaction([
    prisma.expense.create({
      data: {
        userId: req.user.id,
        categoryId: reminder.categoryId,
        amount: reminder.amount,
        description: reminder.title,
        date: toDbDate(date ?? todayIso()),
      },
    }),
    next
      ? prisma.reminder.update({ where: { id: reminder.id }, data: { dueDate: next } })
      : prisma.reminder.delete({ where: { id: reminder.id } }),
  ]);

  res.json({
    expense: serialize.expense(expense),
    reminder: next ? serialize.reminder(updated) : null,
  });
});

export default router;
