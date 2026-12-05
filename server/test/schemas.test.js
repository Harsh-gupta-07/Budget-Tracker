import { test } from "node:test";
import assert from "node:assert/strict";
import * as s from "../lib/schemas.js";

test("signup normalises email and enforces password rules", () => {
  assert.equal(s.signup.parse({ email: "  Me@Example.COM ", password: "Passw0rdX" }).email, "me@example.com");
  assert.throws(() => s.signup.parse({ email: "me@example.com", password: "password1" }));
  assert.throws(() => s.signup.parse({ email: "me@example.com", password: "Pa1" }));
  assert.throws(() => s.signup.parse({ email: "nope", password: "Passw0rdX" }));
});

test("money rounds to paise and rejects zero, negatives and huge amounts", () => {
  const base = { categoryId: "c", description: "x", date: "2026-01-01" };
  assert.equal(s.expenseCreate.parse({ ...base, amount: "10.555" }).amount, 10.56);
  assert.throws(() => s.expenseCreate.parse({ ...base, amount: 0 }));
  assert.throws(() => s.expenseCreate.parse({ ...base, amount: -5 }));
  assert.throws(() => s.expenseCreate.parse({ ...base, amount: 1_000_001 }));
});

test("expenses cannot be dated in the future", () => {
  assert.throws(() => s.expenseCreate.parse({ categoryId: "c", amount: 1, description: "x", date: "2999-01-01" }));
});

test("setup rejects duplicate category names regardless of case", () => {
  const cat = (name) => ({ name, icon: "basket", budget: 100 });
  assert.throws(() => s.categorySetup.parse({ categories: [cat("Food"), cat("food")] }));
  assert.equal(s.categorySetup.parse({ categories: [cat("Food"), cat("Rent")] }).categories.length, 2);
});

test("unknown icons are rejected", () => {
  assert.throws(() => s.categoryCreate.parse({ name: "Food", icon: "../../etc/passwd", budget: 1 }));
});

test("reminders default to one-time", () => {
  const r = s.reminderCreate.parse({ categoryId: "c", title: "Rent", amount: 1, dueDate: "2026-01-01" });
  assert.equal(r.repeat, "NONE");
});
