import { useState } from "react";
import { useTheme } from "../hooks/useTheme";
import { formatMoney } from "../utils/currency";

/** Monthly budget: set/edit form, or a progress bar of spent vs. budget. */
export default function BudgetTracker({ budget, onChange, currencyOptions, budgetInDisplay, spent, displayCurrency }) {
  const { t, s } = useTheme();
  const [editing, setEditing] = useState(false);

  const total = spent || 0;
  const overBudget = budgetInDisplay != null && total > budgetInDisplay;

  if (editing) {
    return (
      <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", flexWrap: "wrap" }}>
        <input
          type="number" inputMode="decimal" min="0" placeholder="Monto"
          aria-label="Monto del presupuesto"
          value={budget.amount}
          onChange={(e) => onChange({ ...budget, amount: e.target.value })}
          style={{ ...s.input, width: 120 }}
        />
        <select
          aria-label="Moneda del presupuesto"
          value={budget.currency}
          onChange={(e) => onChange({ ...budget, currency: e.target.value })}
          style={{ ...s.input, width: 90 }}
        >
          {currencyOptions.map((code) => <option key={code} value={code}>{code}</option>)}
        </select>
        <button onClick={() => setEditing(false)} style={s.primaryButton(false)}>Listo</button>
      </div>
    );
  }

  if (!budgetInDisplay) {
    return (
      <button onClick={() => setEditing(true)} style={{ background: "none", border: `1px dashed ${t.borderStrong}`, borderRadius: 8, color: t.textSecondary, cursor: "pointer", padding: "8px 16px", fontSize: 13, fontFamily: t.sans, width: "100%" }}>
        + Definir presupuesto mensual
      </button>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: t.textSecondary, marginBottom: 6 }}>
        <span>Presupuesto: <strong style={s.tabular}>{formatMoney(budgetInDisplay, displayCurrency)}</strong></span>
        <button onClick={() => setEditing(true)} style={s.linkButton}>Editar</button>
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(100, (total / budgetInDisplay) * 100))} style={{ height: 8, background: t.grid, borderRadius: 6, overflow: "hidden" }}>
        <div style={{
          height: "100%",
          width: `${Math.min(100, (total / budgetInDisplay) * 100)}%`,
          background: overBudget ? t.bad : t.good,
          borderRadius: 6,
          transition: "width 0.4s ease",
        }} />
      </div>
      <div style={{ fontSize: 12, color: overBudget ? t.bad : t.textSecondary, marginTop: 6 }}>
        {overBudget
          ? `Excediste el presupuesto por ${formatMoney(total - budgetInDisplay, displayCurrency)}`
          : `Te quedan ${formatMoney(budgetInDisplay - total, displayCurrency)} este mes`}
      </div>
    </div>
  );
}
