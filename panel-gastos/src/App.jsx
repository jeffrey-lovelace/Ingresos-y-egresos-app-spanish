import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Header from "./components/Header";
import BottomNav from "./components/BottomNav";
import InstallBanner from "./components/InstallBanner";
import MonthSwitcher from "./components/MonthSwitcher";
import AddExpenseButton from "./components/AddExpenseButton";
import UndoToast from "./components/UndoToast";
import Footer from "./components/Footer";
import SummaryView from "./views/SummaryView";
import ExpensesView from "./views/ExpensesView";
import SuggestionsView from "./views/SuggestionsView";
import CategoriesView from "./views/CategoriesView";
import SettingsView from "./views/SettingsView";
import { usePanelData } from "./hooks/usePanelData";
import { useIpCurrencyDetection } from "./hooks/useIpCurrencyDetection";
import { useExchangeRate } from "./hooks/useExchangeRate";
import { usePwaInstall } from "./hooks/usePwaInstall";
import { useStats } from "./hooks/useStats";
import { useExpenseForm } from "./hooks/useExpenseForm";
import { ThemeContext } from "./theme/ThemeContext";
import { LIGHT_THEME, DARK_THEME, createStyles, categoryColorFor } from "./theme/themes";
import { VIEWS, PALETTE, UNDO_DURATION_MS } from "./constants";
import { currentMonth, shiftMonth } from "./utils/dates";
import { downloadBackup, generateId } from "./utils/storage";

/** App root: owns top-level state, wires hooks to views. Rendering lives in views/ and components/. */
export default function App() {
  const data = usePanelData();
  const { expenses, setExpenses, categories, setCategories, rate, localCurrency, foreignCurrency, displayCurrency, darkMode } = data;

  const [view, setView] = useState(VIEWS.SUMMARY);
  const [month, setMonth] = useState(currentMonth);
  const [deletedExpense, setDeletedExpense] = useState(null);
  const formRef = useRef(null);

  const pwa = usePwaInstall();
  const exchangeRate = useExchangeRate(foreignCurrency, localCurrency, data.setRateStr);
  const expenseForm = useExpenseForm({ categories, localCurrency, setExpenses });
  const stats = useStats({ expenses, categories, month, rate, localCurrency, foreignCurrency, displayCurrency, budget: data.budget });

  // First visit: refine currency defaults using the IP country
  const { applyDetectedCurrency } = data;
  const { setField } = expenseForm;
  const handleCurrencyDetected = useCallback((local) => {
    applyDetectedCurrency(local);
    setField("currency", local);
  }, [applyDetectedCurrency, setField]);
  useIpCurrencyDetection(!data.hasSavedCurrency, handleCurrencyDetected);

  // Auto-hide the undo toast
  useEffect(() => {
    if (!deletedExpense) return;
    const timer = setTimeout(() => setDeletedExpense(null), UNDO_DURATION_MS);
    return () => clearTimeout(timer);
  }, [deletedExpense]);

  const theme = useMemo(() => {
    const t = darkMode ? DARK_THEME : LIGHT_THEME;
    return { t, s: createStyles(t), darkMode, categoryColor: (color) => categoryColorFor(color, darkMode) };
  }, [darkMode]);

  // ---------- Actions ----------
  const scrollToForm = (block) =>
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block }), 50);

  const goToForm = () => {
    setView(VIEWS.EXPENSES);
    scrollToForm("start");
  };

  const editExpense = (expense) => {
    expenseForm.startEditing(expense);
    setView(VIEWS.EXPENSES);
    scrollToForm("center");
  };

  const deleteExpense = (id) => {
    const expense = expenses.find((e) => e.id === id);
    setExpenses((list) => list.filter((e) => e.id !== id));
    if (expenseForm.editingId === id) expenseForm.cancelEditing();
    if (expense) setDeletedExpense(expense);
  };

  const undoDelete = () => {
    if (!deletedExpense) return;
    setExpenses((list) => [...list, deletedExpense]);
    setDeletedExpense(null);
  };

  const addCategory = (name) => {
    const id = generateId("cat_");
    setCategories((list) => [...list, { id, name, color: PALETTE[list.length % PALETTE.length] }]);
    expenseForm.setField("categoryId", id);
  };

  /** Returns an error message when the category can't be deleted, otherwise null. */
  const deleteCategory = (id) => {
    if ((stats.countByCategory[id] || 0) > 0) {
      return "Esa categoría tiene gastos registrados — no se puede eliminar. Reasígnalos primero.";
    }
    if (categories.length <= 1) return "Debe quedar al menos una categoría.";
    setCategories((list) => list.filter((c) => c.id !== id));
    return null;
  };

  const resetAll = () => {
    if (!window.confirm("Esto borrará todos tus gastos, categorías y configuración guardados en este navegador. ¿Continuar?")) return;
    data.resetData();
  };

  const exportAll = () => downloadBackup({
    expenses, categories, rateStr: data.rateStr, localCurrency, foreignCurrency, displayCurrency, budget: data.budget, darkMode,
  });

  const currencyOptions = [localCurrency, foreignCurrency];
  const { t } = theme;

  return (
    <ThemeContext.Provider value={theme}>
      <div style={{ minHeight: "100vh", background: t.page, color: t.text, fontFamily: t.sans }}>
        <Header view={view} onNavigate={setView} onToggleTheme={() => data.setDarkMode((v) => !v)} />
        <BottomNav view={view} onNavigate={setView} />

        <main className="page-content" style={{ maxWidth: 1120, margin: "0 auto", padding: "24px 24px 0" }}>
          {pwa.showBanner && (
            <InstallBanner isIOS={pwa.isIOS} canInstall={pwa.canInstall} onInstall={pwa.install} onDismiss={pwa.dismissBanner} />
          )}

          <MonthSwitcher month={month} onChange={(delta) => setMonth((m) => shiftMonth(m, delta))} />

          {view === VIEWS.SUMMARY && (
            <SummaryView
              month={month}
              rate={rate}
              totals={stats.totals}
              byCategory={stats.byCategory}
              monthExpenses={stats.monthExpenses}
              categories={categories}
              localCurrency={localCurrency}
              foreignCurrency={foreignCurrency}
              displayCurrency={displayCurrency}
              onDisplayCurrencyChange={data.setDisplayCurrency}
              budget={data.budget}
              onBudgetChange={data.setBudget}
              budgetInDisplay={stats.budgetInDisplay}
              onGoToSettings={() => setView(VIEWS.SETTINGS)}
              onGoToExpenses={() => setView(VIEWS.EXPENSES)}
              onAddExpense={goToForm}
            />
          )}

          {view === VIEWS.EXPENSES && (
            <ExpensesView
              formRef={formRef}
              expenseForm={expenseForm}
              categories={categories}
              currencyOptions={currencyOptions}
              onNewCategory={() => setView(VIEWS.CATEGORIES)}
              month={month}
              monthExpenses={stats.monthExpenses}
              rate={rate}
              displayCurrency={displayCurrency}
              foreignCurrency={foreignCurrency}
              onEdit={editExpense}
              onDelete={deleteExpense}
            />
          )}

          {view === VIEWS.SUGGESTIONS && (
            <SuggestionsView
              rate={rate}
              stats={stats}
              displayCurrency={displayCurrency}
              onGoToSettings={() => setView(VIEWS.SETTINGS)}
            />
          )}

          {view === VIEWS.CATEGORIES && (
            <CategoriesView
              categories={categories}
              countByCategory={stats.countByCategory}
              onAdd={addCategory}
              onDelete={deleteCategory}
            />
          )}

          {view === VIEWS.SETTINGS && (
            <SettingsView
              pwa={pwa}
              localCurrency={localCurrency}
              foreignCurrency={foreignCurrency}
              onLocalCurrencyChange={data.setLocalCurrency}
              onForeignCurrencyChange={data.setForeignCurrency}
              onSwapCurrencies={data.swapCurrencies}
              rateStr={data.rateStr}
              onRateChange={data.setRateStr}
              exchangeRate={exchangeRate}
              onExport={exportAll}
              onImport={data.replaceData}
              onReset={resetAll}
            />
          )}

          <Footer />
        </main>

        {view !== VIEWS.EXPENSES && <AddExpenseButton onClick={goToForm} />}
        {deletedExpense && <UndoToast message="Gasto eliminado" onUndo={undoDelete} />}
      </div>
    </ThemeContext.Provider>
  );
}
