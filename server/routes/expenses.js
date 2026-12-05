import { Router } from "express";
import { prisma } from "../db.js";
import { HttpError, notFound } from "../lib/http.js";
import { monthRange, toDbDate } from "../lib/dates.js";
import * as schemas from "../lib/schemas.js";
import * as serialize from "../lib/serialize.js";

const router = Router();

export async function assertCategoryOwned(userId, categoryId) {
  const ok = await prisma.category.count({ where: { id: categoryId, userId } });
  if (!ok) throw new HttpError(400, "categoryId: category does not exist");
}

async function findOwned(userId, id) {
  const expense = await prisma.expense.findFirst({ where: { id, userId } });
  if (!expense) throw notFound("Expense");
  return expense;
}

// Expenses for one month (?month=YYYY-MM), or every expense when no month is given.
router.get("/", async (req, res) => {
  const where = { userId: req.user.id };
  if (req.query.month) where.date = monthRange(schemas.monthQuery.parse(req.query.month));
  const expenses = await prisma.expense.findMany({
    where,
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
  res.json({ expenses: expenses.map(serialize.expense) });
});

// Months ("YYYY-MM") that have at least one expense, newest first.
router.get("/months", async (req, res) => {
  const rows = await prisma.$queryRaw`
    SELECT DISTINCT to_char("date", 'YYYY-MM') AS month
    FROM "Expense" WHERE "userId" = ${req.user.id}
    ORDER BY month DESC`;
  res.json({ months: rows.map((r) => r.month) });
});

router.post("/", async (req, res) => {
  const data = schemas.expenseCreate.parse(req.body);
  await assertCategoryOwned(req.user.id, data.categoryId);
  const expense = await prisma.expense.create({
    data: { ...data, date: toDbDate(data.date), userId: req.user.id },
  });
  res.status(201).json({ expense: serialize.expense(expense) });
});

router.patch("/:id", async (req, res) => {
  const data = schemas.expenseUpdate.parse(req.body);
  await findOwned(req.user.id, req.params.id);
  if (data.categoryId) await assertCategoryOwned(req.user.id, data.categoryId);
  if (data.date) data.date = toDbDate(data.date);
  const expense = await prisma.expense.update({ where: { id: req.params.id }, data });
  res.json({ expense: serialize.expense(expense) });
});

router.delete("/:id", async (req, res) => {
  await findOwned(req.user.id, req.params.id);
  await prisma.expense.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

export default router;
