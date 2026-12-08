import { useTheme } from "../hooks/useTheme";

/**
 * Two-option segmented control for picking a currency.
 * variant "subtle": selected option looks raised (display currency selector).
 * variant "accent": selected option is filled with the accent color (expense form).
 */
export default function CurrencyToggle({ options, value, onChange, variant = "subtle", style }) {
  const { t } = useTheme();

  const optionStyle = (selected) => {
    const base = { border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13, fontFamily: t.sans, borderRadius: 7 };
    if (variant === "accent") {
      return { ...base, flex: 1, background: selected ? t.accent : "transparent", color: selected ? "#ffffff" : t.textMuted, transition: "all 0.15s" };
    }
    return {
      ...base, padding: "7px 16px",
      background: selected ? t.surface : "transparent",
      color: selected ? t.text : t.textMuted,
      boxShadow: selected ? "0 1px 2px rgba(11,11,11,0.08)" : "none",
    };
  };

  return (
    <div role="group" style={{ display: "flex", gap: 4, background: t.surfaceSubtle, border: `1px solid ${t.border}`, borderRadius: 10, padding: 4, ...style }}>
      {options.map((code) => (
        <button key={code} onClick={() => onChange(code)} aria-pressed={value === code} style={optionStyle(value === code)}>
          {code}
        </button>
      ))}
    </div>
  );
}
