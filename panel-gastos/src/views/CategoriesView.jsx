import { useState } from "react";
import Icon from "../components/Icon";
import { useTheme } from "../hooks/useTheme";

export default function CategoriesView({ categories, countByCategory, onAdd, onDelete }) {
  const { t, s, categoryColor } = useTheme();
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");

  const canAdd = Boolean(newName.trim());

  const handleAdd = () => {
    if (!canAdd) return;
    onAdd(newName.trim());
    setNewName("");
  };

  const handleDelete = (id) => setError(onDelete(id) || "");

  return (
    <div style={s.column}>
      <div style={s.card}>
        <div style={{ ...s.label, marginBottom: 14 }}>Tus categorías</div>
        {categories.map((c) => {
          const count = countByCategory[c.id] || 0;
          return (
            <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${t.border}` }}>
              <span style={{ width: 14, height: 14, borderRadius: 4, background: categoryColor(c.color), flexShrink: 0 }} />
              <div style={{ flex: 1, fontSize: 14.5, fontWeight: 600 }}>{c.name}</div>
              <div style={{ fontSize: 12.5, color: t.textMuted }}>{count} gasto{count === 1 ? "" : "s"}</div>
              <button onClick={() => handleDelete(c.id)} aria-label={`Eliminar categoría ${c.name}`} title="Eliminar" style={{ ...s.iconButton, color: t.bad }}>
                <Icon name="close" size={15} />
              </button>
            </div>
          );
        })}
        {error && (
          <div role="alert" style={{ marginTop: 12, fontSize: 13, color: t.bad, background: t.badSoft, borderRadius: 8, padding: "8px 12px" }}>{error}</div>
        )}
      </div>

      <div style={s.card}>
        <div style={{ ...s.label, marginBottom: 14 }}>Nueva categoría</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            placeholder="Nombre de la categoría"
            aria-label="Nombre de la nueva categoría"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            style={s.input}
          />
          <button onClick={handleAdd} style={s.primaryButton(!canAdd)} disabled={!canAdd}>Crear</button>
        </div>
      </div>
    </div>
  );
}
