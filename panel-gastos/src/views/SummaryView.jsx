import MissingRateNotice from "../components/MissingRateNotice";
import CurrencyToggle from "../components/CurrencyToggle";
import BudgetTracker from "../components/BudgetTracker";
import CategoryBreakdown from "../components/CategoryBreakdown";
import { RecentExpenseRow } from "../components/ExpenseRow";
import { useTheme } from "../hooks/useTheme";
import { formatMoney } from "../utils/currency";
import { monthTitle } from "../utils/dates";

const RECENT_LIMIT = 5;

export default function SummaryView({
  month, rate, totals, byCategory, monthExpenses, categories,
  localCurrency, foreignCurrency, displayCurrency, onDisplayCurrencyChange,
  budget, onBudgetChange, budgetInDisplay,
  onGoToSettings, onGoToExpenses, onAddExpense,
}) {
  const { t, s } = useTheme();
  const currencyOptions = [localCurrency, foreignCurrency];

  return (
    <div style={s.column}>
      {!rate && (
        <MissingRateNotice onGoToSettings={onGoToSettings}>
          Configura el tipo de cambio para ver el total consolidado y el desglose por categoría.
        </MissingRateNotice>
      )}

      <CurrencyToggle
        options={currencyOptions}
        value={displayCurrency}
        onChange={onDisplayCurrencyChange}
        style={{ alignSelf: "flex-start" }}
      />

      <div className="grid-2">
        {/* Monthly total + budget */}
        <div style={{ ...s.card, textAlign: "center" }}>
          <div style={s.label}>Total del mes</div>
          {rate ? (
            <div style={{ ...s.tabular, fontSize: 40, fontWeight: 700, color: t.text, lineHeight: 1.15, marginTop: 6 }}>
              {formatMoney(totals.combined, displayCurrency)}
            </div>
          ) : (
            <div style={{ ...s.tabular, fontSize: 22, fontWeight: 700, lineHeight: 1.6, marginTop: 6 }}>
              {formatMoney(totals.local, localCurrency)}
              <span style={{ color: t.textMuted, fontSize: 14, margin: "0 6px" }}>+</span>
              {formatMoney(totals.foreign, foreignCurrency)}
            </div>
          )}
          {rate && (totals.local > 0 || totals.foreign > 0) && (
            <div style={{ ...s.tabular, fontSize: 12.5, color: t.textSecondary, marginTop: 8 }}>
              {formatMoney(totals.local, localCurrency)} en {localCurrency} · {formatMoney(totals.foreign, foreignCurrency)} en {foreignCurrency}
            </div>
          )}

          <div style={{ marginTop: 18, borderTop: `1px solid ${t.border}`, paddingTop: 16, textAlign: "left" }}>
            <BudgetTracker
              budget={budget}
              onChange={onBudgetChange}
              currencyOptions={currencyOptions}
              budgetInDisplay={budgetInDisplay}
              spent={totals.combined}
              displayCurrency={displayCurrency}
            />
          </div>
        </div>

        {rate && byCategory.length > 0 && (
          <CategoryBreakdown byCategory={byCategory} displayCurrency={displayCurrency} />
        )}
      </div>

      {/* Recent transactions */}
      <div style={s.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={s.label}>Movimientos recientes</div>
          <button onClick={onGoToExpenses} style={s.linkButton}>Ver todos →</button>
        </div>
        {monthExpenses.length === 0 ? (
          <div style={{ ...s.emptyState, padding: "20px 0" }}>
            Sin gastos en {monthTitle(month).toLowerCase()}.
            <div style={{ marginTop: 10 }}>
              <button onClick={onAddExpense} style={s.primaryButton(false)}>+ Agregar gasto</button>
            </div>
          </div>
        ) : (
          monthExpenses.slice(0, RECENT_LIMIT).map((e) => (
            <RecentExpenseRow key={e.id} expense={e} category={categories.find((c) => c.id === e.categoryId)} />
          ))
        )}
      </div>

      {/* Descriptive content — helps search engines understand the app */}
      <div style={{ ...s.card, background: t.surfaceSubtle }}>
        <div style={{ ...s.label, marginBottom: 10 }}>Acerca de este panel</div>
        <p style={{ fontSize: 13, color: t.textSecondary, lineHeight: 1.6, margin: 0 }}>
          Panel de Gastos es una herramienta gratuita para llevar el control de tus gastos mensuales, pensada para
          quienes manejan dinero en más de una moneda — por ejemplo, ingresos en dólares y gastos en la moneda
          local de tu país. Permite registrar cada gasto en la moneda en la que lo pagaste, actualizar el tipo de
          cambio cuando cambie, definir un presupuesto mensual y ver un desglose visual por categoría. Todos los
          datos se guardan solo en tu navegador — no requiere registro ni cuenta.
        </p>
      </div>
    </div>
  );
}
