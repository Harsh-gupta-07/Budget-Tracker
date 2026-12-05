import { z } from "zod";
import { isIsoDate, isIsoMonth, todayIso, addDays, toDbDate, fromDbDate } from "./dates.js";

export const ICONS = [
  "basket", "bulb", "car", "fork-knife", "play", "bag", "piggy-bank", "home",
  "dumbbell", "eduCap", "health", "creditCard", "dollar", "gift", "paw",
  "child", "plane", "wifi", "phone", "dots",
];

export const MAX_AMOUNT = 1_000_000;

const money = z.coerce
  .number({ error: "must be a number" })
  .positive("must be greater than 0")
  .max(MAX_AMOUNT, `must be at most ${MAX_AMOUNT.toLocaleString("en-IN")}`)
  .transform((n) => Math.round(n * 100) / 100);

const isoDate = z.string().refine(isIsoDate, "must be a valid date (YYYY-MM-DD)");

// Clients may be a timezone ahead of the server, so allow "tomorrow" in UTC.
const notFuture = isoDate.refine(
  (s) => s <= fromDbDate(addDays(toDbDate(todayIso()), 1)),
  "cannot be in the future",
);

export const monthQuery = z.string().refine(isIsoMonth, "must be YYYY-MM");

export const email = z.string().trim().toLowerCase().email("is not a valid email").max(254);

export const password = z
  .string()
  .min(8, "must be at least 8 characters")
  .max(72, "must be at most 72 characters")
  .regex(/[a-z]/, "must contain a lowercase letter")
  .regex(/[A-Z]/, "must contain an uppercase letter")
  .regex(/[0-9]/, "must contain a number");

export const credentials = z.object({ email, password: z.string().min(1, "is required").max(72) });
export const signup = z.object({ email, password });
export const changePassword = z.object({ currentPassword: z.string().min(1).max(72), newPassword: password });

const categoryName = z.string().trim().min(2, "must be at least 2 characters").max(30);
const icon = z.enum(ICONS, { error: "is not a supported icon" });

export const categoryCreate = z.object({ name: categoryName, icon, budget: money });
export const categoryUpdate = categoryCreate.partial();
export const categorySetup = z.object({
  categories: z
    .array(categoryCreate)
    .min(1, "add at least one category")
    .max(30)
    .refine(
      (cats) => new Set(cats.map((c) => c.name.toLowerCase())).size === cats.length,
      "category names must be unique",
    ),
});

const description = z.string().trim().min(1, "is required").max(80);

export const expenseCreate = z.object({
  categoryId: z.string().min(1, "is required"),
  amount: money,
  description,
  date: notFuture,
});
export const expenseUpdate = expenseCreate.partial();

export const repeat = z.enum(["NONE", "WEEKLY", "MONTHLY", "YEARLY"]);

export const reminderCreate = z.object({
  categoryId: z.string().min(1, "is required"),
  title: z.string().trim().min(2, "must be at least 2 characters").max(40),
  amount: money,
  dueDate: isoDate,
  repeat: repeat.default("NONE"),
});
export const reminderUpdate = reminderCreate.partial();
export const reminderPay = z.object({ date: notFuture.optional() });
