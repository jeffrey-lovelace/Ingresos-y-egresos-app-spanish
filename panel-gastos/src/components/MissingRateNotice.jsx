import { useTheme } from "../hooks/useTheme";
import { WARNING_BORDER } from "../theme/themes";

/** Warning shown when no exchange rate is set, with a shortcut to Settings. */
export default function MissingRateNotice({ children, onGoToSettings }) {
  const { t, s } = useTheme();
  return (
    <div style={{ ...s.card, background: t.warningSoft, border: `1px solid ${WARNING_BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
      <span style={{ fontSize: 13.5, color: t.warningText }}>{children}</span>
      <button onClick={onGoToSettings} style={{ ...s.secondaryButton, background: t.surface, whiteSpace: "nowrap" }}>Ir a Ajustes</button>
    </div>
  );
}
