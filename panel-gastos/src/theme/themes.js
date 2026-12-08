import { PALETTE, PALETTE_DARK } from "../constants";

// ---------- Design tokens (validated neutral palette, light + dark) ----------
const FONT_SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export const LIGHT_THEME = {
  page: "#f9f9f7",
  surface: "#ffffff",
  surfaceSubtle: "#fcfcfb",
  border: "rgba(11,11,11,0.10)",
  borderStrong: "rgba(11,11,11,0.16)",
  text: "#0b0b0b",
  textSecondary: "#52514e",
  textMuted: "#898781",
  grid: "#e1e0d9",
  accent: "#2a78d6",
  accentSoft: "rgba(42,120,214,0.10)",
  good: "#0ca30c",
  bad: "#d03b3b",
  badSoft: "rgba(208,59,59,0.08)",
  warning: "#eda100",
  warningSoft: "rgba(237,161,0,0.10)",
  warningText: "#7a5400",
  sans: FONT_SANS,
};

export const DARK_THEME = {
  page: "#0d0d0d",
  surface: "#1a1a19",
  surfaceSubtle: "#161615",
  border: "rgba(255,255,255,0.10)",
  borderStrong: "rgba(255,255,255,0.18)",
  text: "#ffffff",
  textSecondary: "#c3c2b7",
  textMuted: "#898781",
  grid: "#2c2c2a",
  accent: "#3987e5",
  accentSoft: "rgba(57,135,229,0.16)",
  good: "#0ca30c",
  bad: "#e66767",
  badSoft: "rgba(230,103,103,0.12)",
  warning: "#c98500",
  warningSoft: "rgba(201,133,0,0.16)",
  warningText: "#e6b64d",
  sans: FONT_SANS,
};

// Translucent borders that read well on both themes
export const WARNING_BORDER = "rgba(237,161,0,0.3)";
export const ACCENT_BORDER = "rgba(42,120,214,0.3)";
export const DANGER_BORDER = "rgba(208,59,59,0.3)";

/** Category colors are stored with the light palette; swap to the dark variant in dark mode. */
export function categoryColorFor(lightColor, darkMode) {
  const idx = PALETTE.indexOf(lightColor);
  return idx >= 0 && darkMode ? PALETTE_DARK[idx] : lightColor;
}

/** Shared inline style objects derived from the active theme. */
export function createStyles(t) {
  return {
    card: { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px", boxShadow: "0 1px 2px rgba(11,11,11,0.04)" },
    label: { fontSize: 11, letterSpacing: "0.08em", color: t.textMuted, textTransform: "uppercase", fontWeight: 600 },
    input: {
      background: t.surface,
      border: `1px solid ${t.borderStrong}`,
      borderRadius: 10,
      color: t.text,
      padding: "10px 12px",
      fontSize: 14.5,
      fontFamily: t.sans,
      outline: "none",
      width: "100%",
      boxSizing: "border-box",
    },
    primaryButton: (disabled) => ({
      padding: "11px 18px", borderRadius: 10, border: "none", cursor: disabled ? "not-allowed" : "pointer",
      background: disabled ? t.grid : t.accent, color: disabled ? t.textMuted : "#ffffff",
      fontWeight: 600, fontSize: 14.5, fontFamily: t.sans, transition: "background 0.15s",
    }),
    secondaryButton: { padding: "11px 16px", borderRadius: 10, border: `1px solid ${t.borderStrong}`, background: t.surface, color: t.text, cursor: "pointer", fontSize: 14, fontFamily: t.sans },
    dangerButton: { padding: "10px 14px", borderRadius: 10, border: `1px solid ${t.bad}`, background: t.badSoft, color: t.bad, cursor: "pointer", fontSize: 13.5, fontFamily: t.sans, fontWeight: 600 },
    linkButton: { background: "none", border: "none", color: t.accent, cursor: "pointer", fontSize: 12.5, fontFamily: t.sans, fontWeight: 600, padding: 0 },
    iconButton: { display: "flex", background: "none", border: "none", cursor: "pointer", padding: 6 },
    tabular: { fontVariantNumeric: "tabular-nums" },
    emptyState: { textAlign: "center", color: t.textMuted, fontSize: 14 },
    column: { display: "flex", flexDirection: "column", gap: 16 },
    hint: { fontSize: 12.5, color: t.textSecondary, marginTop: 4, marginBottom: 14 },
  };
}
