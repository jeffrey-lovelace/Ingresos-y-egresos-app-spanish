import CurrencyToggle from "./CurrencyToggle";
import { useTheme } from "../hooks/useTheme";
import { NEW_CATEGORY_OPTION } from "../constants";

/** Add / edit expense form. State lives in useExpenseForm; this only renders it. */
export default function ExpenseForm({ ref, form, setField, isEditing, isAmountValid, categories, currencyOptions, onSave, onCancel, onNewCategory }) {
  const { t, s } = useTheme();
  const field = { ...s.input, minWidth: 0 };

  const handleCategoryChange = (e) => {
    if (e.target.value === NEW_CATEGORY_OPTION) {
      onNewCategory();
      return;
    }
    setField("categoryId", e.target.value);
  };

  return (
    <div ref={ref} style={{ ...s.card, border: `1px solid ${isEditing ? t.accent : t.border}` }}>
      <div style={{ ...s.label, color: isEditing ? t.accent : t.textMuted, marginBottom: 14 }}>
        {isEditing ? "Editando gasto" : "Agregar gasto"}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <input
          placeholder="Descripción (opcional)"
          aria-label="Descripción"
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
          style={{ ...field, gridColumn: "1 / -1" }}
        />
        <input
          type="number" inputMode="decimal" min="0" step="0.01"
          placeholder="Monto"
          aria-label="Monto"
          value={form.amount}
          onChange={(e) => setField("amount", e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSave()}
          style={{ ...field, fontSize: 16, fontWeight: 600 }}
        />
        <CurrencyToggle
          variant="accent"
          options={currencyOptions}
          value={form.currency}
          onChange={(code) => setField("currency", code)}
          style={{ minWidth: 0 }}
        />
        <select aria-label="Categoría" value={form.categoryId} onChange={handleCategoryChange} style={field}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          <option value={NEW_CATEGORY_OPTION}>+ Nueva categoría…</option>
        </select>
        <input
          type="date"
          aria-label="Fecha"
          value={form.date}
          onChange={(e) => setField("date", e.target.value)}
          style={field}
        />
      </div>

      {!isEditing && (
        <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: 13, color: t.textSecondary, cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={form.recurring}
            onChange={(e) => setField("recurring", e.target.checked)}
            style={{ width: 16, height: 16, accentColor: t.accent, cursor: "pointer" }}
          />
          Repetir este gasto cada mes
        </label>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <button onClick={onSave} disabled={!isAmountValid} style={{ ...s.primaryButton(!isAmountValid), flex: 1 }}>
          {isEditing ? "Guardar cambios" : "Agregar gasto"}
        </button>
        {isEditing && <button onClick={onCancel} style={s.secondaryButton}>Cancelar</button>}
      </div>
    </div>
  );
}
