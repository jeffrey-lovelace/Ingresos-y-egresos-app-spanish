import Icon from "./Icon";
import { NAV_ITEMS } from "../constants";
import { useTheme } from "../hooks/useTheme";

/** Sticky top bar: logo, desktop navigation and theme toggle. */
export default function Header({ view, onNavigate, onToggleTheme }) {
  const { t, darkMode } = useTheme();

  return (
    <header style={{ position: "sticky", top: 0, zIndex: 10, background: t.surface, borderBottom: `1px solid ${t.border}` }}>
      <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, minHeight: 58 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 15.5 }}>
          <span style={{ width: 26, height: 26, borderRadius: 7, background: t.accent, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>$</span>
          Panel de Gastos
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <nav className="top-nav" style={{ gap: 2 }}>
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? "page" : undefined}
                  style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "8px 12px", borderRadius: 8, border: "none", cursor: "pointer",
                    background: active ? t.accentSoft : "transparent",
                    color: active ? t.accent : t.textSecondary,
                    fontWeight: active ? 700 : 500, fontSize: 13.5, fontFamily: t.sans,
                  }}
                >
                  <Icon name={item.icon} />{item.label}
                </button>
              );
            })}
          </nav>
          <button
            onClick={onToggleTheme}
            aria-label={darkMode ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            title={darkMode ? "Modo claro" : "Modo oscuro"}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 8, border: `1px solid ${t.borderStrong}`, background: t.surfaceSubtle, color: t.textSecondary, cursor: "pointer", flexShrink: 0 }}
          >
            <Icon name={darkMode ? "sun" : "moon"} />
          </button>
        </div>
      </div>
    </header>
  );
}
