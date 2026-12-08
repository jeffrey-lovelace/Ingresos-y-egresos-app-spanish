import { useMemo } from "react";
import { convert } from "../utils/currency";
import { currentMonth, shiftMonth, daysInMonth, shortMonthName } from "../utils/dates";
import { expensesInMonth, totalsByCategory, totalInDisplay } from "../utils/calculations";

const DOMINANT_CATEGORY_SHARE = 0.35;
const MONTH_OVER_MONTH_INCREASE = 0.2;
const MAX_INCREASES_SHOWN = 3;
const MIN_DAYS_FOR_PROJECTION = 3;
const HISTORY_MONTHS = 6;

/** Derived numbers for the summary and suggestions views. Pure calculations, no side effects. */
export function useStats({ expenses, categories, month, rate, localCurrency, foreignCurrency, displayCurrency, budget }) {
  const conversion = useMemo(() => ({ displayCurrency, rate, foreignCurrency }), [displayCurrency, rate, foreignCurrency]);

  const monthExpenses = useMemo(
    () => expensesInMonth(expenses, month).sort((a, b) => b.date.localeCompare(a.date)),
    [expenses, month]
  );

  const previousMonthExpenses = useMemo(() => expensesInMonth(expenses, shiftMonth(month, -1)), [expenses, month]);

  const totals = useMemo(() => {
    let local = 0, foreign = 0;
    for (const e of monthExpenses) {
      if (e.currency === foreignCurrency) foreign += Number(e.amount) || 0;
      else local += Number(e.amount) || 0;
    }
    const combined = rate
      ? displayCurrency === localCurrency ? local + foreign * rate : foreign + local / rate
      : null;
    return { local, foreign, combined };
  }, [monthExpenses, rate, displayCurrency, localCurrency, foreignCurrency]);

  const byCategory = useMemo(() => {
    if (!rate) return [];
    const map = totalsByCategory(monthExpenses, conversion);
    return categories
      .map((c) => ({ ...c, total: map[c.id] || 0 }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [monthExpenses, rate, categories, conversion]);

  const budgetInDisplay = useMemo(() => {
    const amount = parseFloat(budget.amount);
    if (!amount || amount <= 0) return null;
    return convert(amount, budget.currency, displayCurrency, rate, foreignCurrency);
  }, [budget, displayCurrency, rate, foreignCurrency]);

  const countByCategory = useMemo(() => {
    const map = {};
    for (const e of expenses) map[e.categoryId] = (map[e.categoryId] || 0) + 1;
    return map;
  }, [expenses]);

  // ---------- Suggestions (computed from the user's own data, no external AI) ----------
  const spendingPace = useMemo(() => {
    if (!rate || month !== currentMonth() || totals.combined == null) return null;
    const totalDays = daysInMonth(month);
    const today = new Date().getDate();
    if (today < MIN_DAYS_FOR_PROJECTION) return null; // too early in the month to project
    return { today, totalDays, projection: (totals.combined / today) * totalDays };
  }, [rate, month, totals.combined]);

  const dominantCategory = useMemo(() => {
    if (!byCategory.length) return null;
    const total = byCategory.reduce((sum, c) => sum + c.total, 0);
    const top = byCategory[0];
    const share = total > 0 ? top.total / total : 0;
    return share >= DOMINANT_CATEGORY_SHARE ? { ...top, share } : null;
  }, [byCategory]);

  const categoryIncreases = useMemo(() => {
    if (!rate || previousMonthExpenses.length === 0) return [];
    const current = totalsByCategory(monthExpenses, conversion);
    const previous = totalsByCategory(previousMonthExpenses, conversion);
    return categories
      .map((c) => {
        const now = current[c.id] || 0;
        const before = previous[c.id] || 0;
        if (before <= 0 || now <= 0) return null;
        return { ...c, current: now, previous: before, change: (now - before) / before };
      })
      .filter((x) => x && x.change >= MONTH_OVER_MONTH_INCREASE)
      .sort((a, b) => b.change - a.change)
      .slice(0, MAX_INCREASES_SHOWN);
  }, [rate, monthExpenses, previousMonthExpenses, categories, conversion]);

  const history = useMemo(() => {
    if (!rate) return [];
    const result = [];
    for (let i = HISTORY_MONTHS - 1; i >= 0; i--) {
      const key = shiftMonth(month, -i);
      result.push({
        key,
        label: shortMonthName(key),
        total: totalInDisplay(expensesInMonth(expenses, key), conversion),
        isCurrent: key === month,
      });
    }
    return result;
  }, [expenses, month, rate, conversion]);

  return {
    monthExpenses,
    totals,
    byCategory,
    budgetInDisplay,
    countByCategory,
    spendingPace,
    dominantCategory,
    categoryIncreases,
    history,
    showHistory: history.filter((m) => m.total > 0).length >= 2,
    hasSuggestions: Boolean(spendingPace || dominantCategory || categoryIncreases.length > 0),
  };
}
