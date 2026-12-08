import Icon from "./Icon";
import { useTheme } from "../hooks/useTheme";
import { monthTitle } from "../utils/dates";

/** Previous / next month navigation with the month title. */
export default function MonthSwitcher({ month, onChange }) {
  const { t } = useTheme();
  const arrowStyle = { display: "flex", alignItems: "center", justifyContent: "center", background: t.surface, border: `1px solid ${t.borderStrong}`, borderRadius: 8, color: t.text, width: 32, height: 32, cursor: "pointer" };

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 20 }}>
      <button onClick={() => onChange(-1)} aria-label="Mes anterior" style={arrowStyle}><Icon name="chevronLeft" /></button>
      <h1 style={{ fontFamily: t.sans, fontSize: 20, fontWeight: 700, margin: 0, minWidth: 160, textAlign: "center", color: t.text }}>{monthTitle(month)}</h1>
      <button onClick={() => onChange(1)} aria-label="Mes siguiente" style={arrowStyle}><Icon name="chevronRight" /></button>
    </div>
  );
}
