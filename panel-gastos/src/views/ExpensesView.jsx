import { useState, useMemo } from "react";
import Icon from "../components/Icon";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseRow from "../components/ExpenseRow";
import { useTheme } from "../hooks/useTheme";
import { convert } from "../utils/currency";
import { monthTitle } from "../utils/dates";

const ALL_CATEGORIES = "todas";

export default function ExpensesView({
  formRef, expenseForm, categories, currencyOptions, onNewCategory,
  month, monthExpenses, rate, displayCurrency, foreignCurrency, onEdit, onDelete,
}) {
  const { t, s } = useTheme();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(ALL_CATEGORIES);

  const filtered = useMemo(() => {
    const text = search.trim().toLowerCase();
    return monthExpenses.filter((e) => {
      if (categoryFilter !== ALL_CATEGORIES && e.categoryId !== categoryFilter) return false;
      if (text && !(e.name || "").toLowerCase().includes(text)) return false;
      return true;
    });
  }, [monthExpenses, search, categoryFilter]);

  const countLabel = filtered.length !== monthExpenses.length ? `${filtered.length} de ${monthExpenses.length}` : filtered.length;

  return (
    <div className="grid-2 grid-2--expenses">
      <ExpenseForm
        ref={formRef}
        form={expenseForm.form}
        setField={expenseForm.setField}
        isEditing={Boolean(expenseForm.editingId)}
        isAmountValid={expenseForm.isAmountValid}
        categories={categories}
        currencyOptions={currencyOptions}
        onSave={expenseForm.save}
        onCancel={expenseForm.cancelEditing}
        onNewCategory={onNewCategory}
      />

      <div style={s.card}>
        <div style={{ ...s.label, marginBottom: 14 }}>Movimientos · {countLabel}</div>

        {monthExpenses.length > 0 && (
          <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 140, position: "relative" }}>
              <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: t.textMuted, display: "flex" }}>
                <Icon name="search" size={14} />
              </span>
              <input
                type="search"
                placeholder="Buscar por nombre…"
                aria-label="Buscar gastos por nombre"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ ...s.input, paddingLeft: 32, fontSize: 13.5 }}
              />
            </div>
            <select
              aria-label="Filtrar por categoría"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{ ...s.input, width: "auto", minWidth: 130, fontSize: 13.5 }}
            >
              <option value={ALL_CATEGORIES}>Todas las categorías</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        )}

        {monthExpenses.length === 0 ? (
          <div style={{ ...s.emptyState, padding: "24px 0" }}>
            Sin gastos registrados en {monthTitle(month).toLowerCase()}.<br />Agrega el primero arriba.
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ ...s.emptyState, padding: "24px 0" }}>Ningún gasto coincide con tu búsqueda.</div>
        ) : (
          filtered.map((e) => (
            <ExpenseRow
              key={e.id}
              expense={e}
              category={categories.find((c) => c.id === e.categoryId)}
              convertedAmount={convert(Number(e.amount), e.currency, displayCurrency, rate, foreignCurrency)}
              displayCurrency={displayCurrency}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
