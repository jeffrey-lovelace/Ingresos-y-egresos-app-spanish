import Icon from "./Icon";
import { useTheme } from "../hooks/useTheme";
import { formatMoney } from "../utils/currency";

/** Full expense row with converted amount and edit/delete actions. */
export default function ExpenseRow({ expense, category, convertedAmount, displayCurrency, onEdit, onDelete }) {
  const { t, s, categoryColor } = useTheme();
  const { name, amount, currency, date, recurring } = expense;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: `1px solid ${t.border}` }}>
      <span style={{ width: 4, alignSelf: "stretch", borderRadius: 2, background: category ? categoryColor(category.color) : t.textMuted, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ fontSize: 14.5, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</div>
          {recurring && <RecurringMark size={12} />}
        </div>
        <div style={{ fontSize: 12, color: t.textMuted }}>
          {category?.name || "Otros"} · {date.slice(8, 10)}/{date.slice(5, 7)}
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ ...s.tabular, fontSize: 14.5, fontWeight: 700 }}>{formatMoney(amount, currency)}</div>
        {currency !== displayCurrency && convertedAmount != null && (
          <div style={{ ...s.tabular, fontSize: 11.5, color: t.textMuted }}>≈ {formatMoney(convertedAmount, displayCurrency)}</div>
        )}
      </div>
      <div style={{ display: "flex", gap: 2 }}>
        <button onClick={() => onEdit(expense)} aria-label={`Editar ${name}`} title="Editar" style={{ ...s.iconButton, color: t.textMuted }}><Icon name="edit" size={15} /></button>
        <button onClick={() => onDelete(expense.id)} aria-label={`Eliminar ${name}`} title="Eliminar" style={{ ...s.iconButton, color: t.bad }}><Icon name="close" size={15} /></button>
      </div>
    </div>
  );
}

/** Compact read-only row used in the "recent transactions" list. */
export function RecentExpenseRow({ expense, category }) {
  const { t, s, categoryColor } = useTheme();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", borderBottom: `1px solid ${t.border}` }}>
      <span style={{ width: 8, height: 8, borderRadius: 4, background: category ? categoryColor(category.color) : t.textMuted, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 5 }}>
        <span style={{ fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{expense.name}</span>
        {expense.recurring && <RecurringMark size={11} />}
      </div>
      <div style={{ ...s.tabular, fontSize: 14, fontWeight: 600 }}>{formatMoney(expense.amount, expense.currency)}</div>
    </div>
  );
}

function RecurringMark({ size }) {
  const { t } = useTheme();
  return (
    <span title="Gasto recurrente" style={{ color: t.textMuted, display: "flex", flexShrink: 0 }}>
      <Icon name="repeat" size={size} />
    </span>
  );
}
