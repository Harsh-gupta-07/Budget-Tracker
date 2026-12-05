import { test } from "node:test";
import assert from "node:assert/strict";
import { addMonths, isIsoDate, isIsoMonth, monthRange, nextOccurrence, toDbDate, fromDbDate } from "../lib/dates.js";

const d = (s) => toDbDate(s);
const iso = (date) => fromDbDate(date);

test("isIsoDate rejects impossible dates", () => {
  assert.equal(isIsoDate("2026-02-28"), true);
  assert.equal(isIsoDate("2026-02-30"), false);
  assert.equal(isIsoDate("2026-13-01"), false);
  assert.equal(isIsoDate("26-1-1"), false);
});

test("isIsoMonth", () => {
  assert.equal(isIsoMonth("2026-12"), true);
  assert.equal(isIsoMonth("2026-00"), false);
  assert.equal(isIsoMonth("2026-13"), false);
});

test("monthRange covers exactly one month, across a year boundary", () => {
  const r = monthRange("2026-12");
  assert.equal(iso(r.gte), "2026-12-01");
  assert.equal(iso(r.lt), "2027-01-01");
});

test("addMonths clamps to the end of shorter months", () => {
  assert.equal(iso(addMonths(d("2026-01-31"), 1)), "2026-02-28");
  assert.equal(iso(addMonths(d("2028-01-31"), 1)), "2028-02-29");
  assert.equal(iso(addMonths(d("2026-11-15"), 2)), "2027-01-15");
});

test("nextOccurrence per repeat type", () => {
  assert.equal(iso(nextOccurrence(d("2026-12-30"), "WEEKLY")), "2027-01-06");
  assert.equal(iso(nextOccurrence(d("2026-12-08"), "MONTHLY")), "2027-01-08");
  assert.equal(iso(nextOccurrence(d("2028-02-29"), "YEARLY")), "2029-02-28");
  assert.equal(nextOccurrence(d("2026-12-08"), "NONE"), null);
});
