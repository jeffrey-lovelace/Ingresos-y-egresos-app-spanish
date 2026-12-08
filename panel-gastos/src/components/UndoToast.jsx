import { useTheme } from "../hooks/useTheme";

/** Bottom toast offering to undo the last deletion (positioned via .undo-toast in index.css). */
export default function UndoToast({ message, onUndo }) {
  const { t } = useTheme();
  return (
    <div
      className="undo-toast"
      role="status"
      style={{
        background: t.text, color: t.page, borderRadius: 10, padding: "12px 16px",
        display: "flex", alignItems: "center", gap: 16, boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
        fontSize: 13.5, fontFamily: t.sans,
      }}
    >
      <span>{message}</span>
      <button onClick={onUndo} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 700, fontSize: 13.5, textDecoration: "underline", padding: 0, fontFamily: t.sans }}>
        Deshacer
      </button>
    </div>
  );
}
