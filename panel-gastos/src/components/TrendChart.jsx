import { useTheme } from "../hooks/useTheme";
import { userLocale } from "../utils/currency";

const MAX_BAR_HEIGHT = 110;

/** Bar chart of total spending over the last months. */
export default function TrendChart({ history }) {
  const { t, s } = useTheme();
  const maxTotal = Math.max(...history.map((m) => m.total), 1);

  return (
    <div style={s.card}>
      <div style={{ ...s.label, marginBottom: 18 }}>Tendencia de los últimos 6 meses</div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
        {history.map((m) => {
          const height = Math.max(Math.round((m.total / maxTotal) * MAX_BAR_HEIGHT), m.total > 0 ? 6 : 2);
          return (
            <div key={m.key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{ ...s.tabular, fontSize: 10, color: t.textMuted, minHeight: 14 }}>
                {m.total > 0 ? Math.round(m.total).toLocaleString(userLocale) : ""}
              </div>
              <div style={{ width: "100%", maxWidth: 34, height, background: m.isCurrent ? t.accent : t.grid, borderRadius: "4px 4px 0 0", transition: "height 0.3s ease" }} />
              <div style={{ fontSize: 11, color: m.isCurrent ? t.accent : t.textMuted, fontWeight: m.isCurrent ? 700 : 500 }}>{m.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
