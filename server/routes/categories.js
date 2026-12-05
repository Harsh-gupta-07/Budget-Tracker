import { Router } from "express";
import { prisma } from "../db.js";
import { HttpError, notFound } from "../lib/http.js";
import { monthRange, currentMonth } from "../lib/dates.js";
import * as schemas from "../lib/schemas.js";
import * as serialize from "../lib/serialize.js";

const router = Router();

async function spentByCategory(userId, month) {
  const rows = await prisma.expense.groupBy({
    by: ["categoryId"],
    where: { userId, date: monthRange(month) },
    _sum: { amount: true },
  });
  return new Map(rows.map((r) => [r.categoryId, r._sum.amount]));
}

async function findOwned(userId, id) {
  const category = await prisma.category.findFirst({ where: { id, userId } });
  if (!category) throw notFound("Category");
  return category;
}

// Categories with what was spent in each during the given month.
router.get("/", async (req, res) => {
  const month = req.query.month ? schemas.monthQuery.parse(req.query.month) : currentMonth();
  const [categories, spent] = await Promise.all([
    prisma.category.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "asc" } }),
    spentByCategory(req.user.id, month),
  ]);
  res.json({ month, categories: categories.map((c) => serialize.category(c, spent.get(c.id))) });
});

// First-run setup: creates the starting categories and marks the account onboarded.
router.post("/setup", async (req, res) => {
  if (req.user.onboarded) throw new HttpError(409, "Account is already set up");
  const { categories } = schemas.categorySetup.parse(req.body);
  await prisma.$transaction([
    prisma.category.createMany({ data: categories.map((c) => ({ ...c, userId: req.user.id })) }),
    prisma.user.update({ where: { id: req.user.id }, data: { onboarded: true } }),
  ]);
  res.status(201).json({ ok: true });
});

router.post("/", async (req, res) => {
  const data = schemas.categoryCreate.parse(req.body);
  const category = await prisma.category.create({ data: { ...data, userId: req.user.id } });
  res.status(201).json({ category: serialize.category(category) });
});

router.patch("/:id", async (req, res) => {
  const data = schemas.categoryUpdate.parse(req.body);
  await findOwned(req.user.id, req.params.id);
  const category = await prisma.category.update({ where: { id: req.params.id }, data });
  res.json({ category: serialize.category(category) });
});

// Deleting a category also deletes its expenses and reminders (cascade).
router.delete("/:id", async (req, res) => {
  await findOwned(req.user.id, req.params.id);
  const count = await prisma.category.count({ where: { userId: req.user.id } });
  if (count <= 1) throw new HttpError(400, "You need at least one category");
  await prisma.category.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

export default router;
