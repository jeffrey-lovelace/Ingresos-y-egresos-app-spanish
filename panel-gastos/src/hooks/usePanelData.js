import { useState, useEffect, useCallback } from "react";
import { DEFAULT_CATEGORIES } from "../constants";
import { detectLocalCurrency, defaultForeignCurrency, parseRate } from "../utils/currency";
import { loadSavedData, saveData, clearSavedData, addRecurringInstallments } from "../utils/storage";
import { currentMonth } from "../utils/dates";

const prefersDarkMode = () =>
  typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches);

/**
 * Owns all persisted app data: expenses, categories, currencies, rate, budget and theme.
 * State is initialized synchronously from localStorage and saved back on every change.
 */
export function usePanelData() {
  const [saved] = useState(loadSavedData);
  const detected = detectLocalCurrency();

  const [expenses, setExpenses] = useState(() => saved.expenses ?? []);
  const [categories, setCategories] = useState(() => saved.categories ?? DEFAULT_CATEGORIES);
  const [rateStr, setRateStr] = useState(() => saved.rateStr ?? "");
  const [localCurrency, setLocalCurrency] = useState(() => saved.localCurrency ?? detected);
  const [foreignCurrency, setForeignCurrency] = useState(() => saved.foreignCurrency ?? defaultForeignCurrency(detected));
  const [displayCurrency, setDisplayCurrency] = useState(() => saved.displayCurrency ?? detected);
  const [budget, setBudget] = useState(() => saved.budget ?? { amount: "", currency: defaultForeignCurrency(detected) });
  const [darkMode, setDarkMode] = useState(() => saved.darkMode ?? prefersDarkMode());

  const hasSavedCurrency = Boolean(saved.localCurrency);

  // Persist every change
  useEffect(() => {
    saveData({ expenses, categories, rateStr, localCurrency, foreignCurrency, displayCurrency, budget, darkMode });
  }, [expenses, categories, rateStr, localCurrency, foreignCurrency, displayCurrency, budget, darkMode]);

  // Native form controls and scrollbars follow the theme
  useEffect(() => {
    document.documentElement.style.colorScheme = darkMode ? "dark" : "light";
  }, [darkMode]);

  // Create this month's installment of each recurring expense, once on load
  useEffect(() => {
    setExpenses((list) => addRecurringInstallments(list, currentMonth()));
  }, []);

  /** Applies a newly detected local currency and re-derives the dependent defaults. */
  const applyDetectedCurrency = useCallback((local) => {
    setLocalCurrency(local);
    setForeignCurrency(defaultForeignCurrency(local));
    setDisplayCurrency((current) => (current === "USD" && local !== "USD" ? local : current));
    setBudget((b) => ({ ...b, currency: defaultForeignCurrency(local) }));
  }, []);

  /** Replaces state with imported data; fields missing from the backup are kept. */
  const replaceData = (d) => {
    setExpenses(d.expenses ?? []);
    if (d.categories) setCategories(d.categories);
    if (d.rateStr) setRateStr(d.rateStr);
    if (d.localCurrency) setLocalCurrency(d.localCurrency);
    if (d.foreignCurrency) setForeignCurrency(d.foreignCurrency);
    if (d.displayCurrency) setDisplayCurrency(d.displayCurrency);
    if (d.budget) setBudget(d.budget);
    if (typeof d.darkMode === "boolean") setDarkMode(d.darkMode);
  };

  const resetData = () => {
    clearSavedData();
    setExpenses([]);
    setCategories(DEFAULT_CATEGORIES);
    setRateStr("");
    setBudget({ amount: "", currency: foreignCurrency });
  };

  const swapCurrencies = () => {
    setLocalCurrency(foreignCurrency);
    setForeignCurrency(localCurrency);
  };

  return {
    expenses, setExpenses,
    categories, setCategories,
    rateStr, setRateStr, rate: parseRate(rateStr),
    localCurrency, setLocalCurrency,
    foreignCurrency, setForeignCurrency,
    displayCurrency, setDisplayCurrency,
    budget, setBudget,
    darkMode, setDarkMode,
    hasSavedCurrency,
    applyDetectedCurrency,
    replaceData,
    resetData,
    swapCurrencies,
  };
}
