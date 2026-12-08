import Icon from "./Icon";
import { useTheme } from "../hooks/useTheme";

/** Floating "+" button (positioned via .fab-add in index.css). */
export default function AddExpenseButton({ onClick }) {
  const { t } = useTheme();
  return (
    <button
      onClick={onClick}
      aria-label="Agregar gasto"
      title="Agregar gasto"
      className="fab-add"
      style={{
        width: 56, height: 56, borderRadius: 28, border: "none", cursor: "pointer",
        background: t.accent, color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 4px 14px rgba(42,120,214,0.4)",
      }}
    >
      <Icon name="plus" size={26} />
    </button>
  );
}
