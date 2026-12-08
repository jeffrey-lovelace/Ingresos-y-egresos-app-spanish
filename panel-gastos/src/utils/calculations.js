import { convert } from "./currency";
import { monthOf } from "./dates";

/** Expenses whose date falls in the given "YYYY-MM" month. */
export const expensesInMonth = (expenses, month) => expenses.filter((e) => monthOf(e.date) === month);

/**
 * Expense amount in the display currency (0 when it can't be converted).
 * `conversion` = { displayCurrency, rate, foreignCurrency }
 */
export function amountInDisplay(expense, { displayCurrency, rate, foreignCurrency }) {
  return convert(Number(expense.amount) || 0, expense.currency, displayCurrency, rate, foreignCurrency) || 0;
}

/** Map of categoryId → total in the display currency. */
export function totalsByCategory(expenses, conversion) {
  const totals = {};
  for (const e of expenses) {
    totals[e.categoryId] = (totals[e.categoryId] || 0) + amountInDisplay(e, conversion);
  }
  return totals;
}

/** Sum of a list of expenses in the display currency. */
export const totalInDisplay = (expenses, conversion) =>
  expenses.reduce((sum, e) => sum + amountInDisplay(e, conversion), 0);
