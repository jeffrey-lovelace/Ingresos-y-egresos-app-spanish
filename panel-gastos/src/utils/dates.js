import { MONTHS } from "../constants";

// Dates are handled as local-time strings ("YYYY-MM-DD" / "YYYY-MM").
// Avoid new Date("YYYY-MM-DD"): it parses as UTC and can shift the day.

/** Today's date in local time, "YYYY-MM-DD". */
export function todayISO() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

/** Current month, "YYYY-MM". */
export const currentMonth = () => todayISO().slice(0, 7);

/** Month key of a Date, "YYYY-MM". */
export const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

const monthParts = (month) => month.split("-").map(Number);

/** Shifts a "YYYY-MM" month by `delta` months (negative goes back). */
export function shiftMonth(month, delta) {
  const [y, m] = monthParts(month);
  return monthKey(new Date(y, m - 1 + delta, 1));
}

/** Number of days in a "YYYY-MM" month. */
export function daysInMonth(month) {
  const [y, m] = monthParts(month);
  return new Date(y, m, 0).getDate();
}

/** Display title for a month, e.g. "Marzo 2026". */
export function monthTitle(month) {
  const [y, m] = monthParts(month);
  return `${MONTHS[m - 1]} ${y}`;
}

/** Short display name, e.g. "Mar". */
export const shortMonthName = (month) => MONTHS[monthParts(month)[1] - 1].slice(0, 3);

/** "YYYY-MM-DD" → "YYYY-MM", tolerant of missing dates. */
export const monthOf = (date) => (date || "").slice(0, 7);
