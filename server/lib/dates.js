// All calendar dates are stored as Postgres DATE and handled as "YYYY-MM-DD"
// strings at the edges, so no timezone can shift them by a day.

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isIsoDate(s) {
  if (typeof s !== "string" || !ISO_DATE.test(s)) return false;
  const d = new Date(`${s}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export const isIsoMonth = (s) => typeof s === "string" && ISO_MONTH.test(s);

export const toDbDate = (s) => new Date(`${s}T00:00:00.000Z`);

export const fromDbDate = (d) => d.toISOString().slice(0, 10);

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

/** [start, end) range covering a "YYYY-MM" month. */
export function monthRange(month) {
  const [y, m] = month.split("-").map(Number);
  return {
    gte: new Date(Date.UTC(y, m - 1, 1)),
    lt: new Date(Date.UTC(y, m, 1)),
  };
}

export function currentMonth() {
  return todayIso().slice(0, 7);
}

/** Adds months, clamping to the last day of the target month (Jan 31 -> Feb 28). */
export function addMonths(date, months) {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(date.getUTCDate(), lastDay)));
}

export function addDays(date, days) {
  return new Date(date.getTime() + days * 86_400_000);
}

export function nextOccurrence(date, repeat) {
  switch (repeat) {
    case "WEEKLY":
      return addDays(date, 7);
    case "MONTHLY":
      return addMonths(date, 1);
    case "YEARLY":
      return addMonths(date, 12);
    default:
      return null;
  }
}
