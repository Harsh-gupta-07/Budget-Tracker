const inrWhole = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const inrPaise = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ₹1,500 for whole amounts, ₹1,500.50 otherwise (never ₹1,500.5). */
export function formatMoney(n) {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return (Number.isInteger(v) ? inrWhole : inrPaise).format(v);
}

const pad = (n) => String(n).padStart(2, "0");

/** Today in the user's timezone, as YYYY-MM-DD. */
export function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const currentMonthLocal = () => todayLocal().slice(0, 7);

// Parse YYYY-MM-DD as a calendar date (no timezone shift).
const toUtc = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d || 1);
};

export function formatDate(iso, opts = { day: "numeric", month: "short", year: "numeric" }) {
  return new Date(toUtc(iso)).toLocaleDateString("en-IN", { ...opts, timeZone: "UTC" });
}

export function formatMonth(month, opts = { month: "long", year: "numeric" }) {
  return new Date(toUtc(`${month}-01`)).toLocaleDateString("en-IN", { ...opts, timeZone: "UTC" });
}

/** Whole days from today until the date (negative when it has passed). */
export function daysUntil(iso) {
  return Math.round((toUtc(iso) - toUtc(todayLocal())) / 86_400_000);
}

export function dueLabel(iso) {
  const days = daysUntil(iso);
  if (days < 0) return `Overdue by ${-days} day${days === -1 ? "" : "s"}`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

export const percent = (part, total) => (total > 0 ? (part / total) * 100 : 0);

export const REPEAT_LABELS = {
  NONE: "One-time",
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
  YEARLY: "Yearly",
};
