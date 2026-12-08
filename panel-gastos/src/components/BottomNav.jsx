import Icon from "./Icon";
import { NAV_ITEMS } from "../constants";
import { useTheme } from "../hooks/useTheme";

/** Fixed bottom tab bar, shown only on mobile (see .bottom-nav in index.css). */
export default function BottomNav({ view, onNavigate }) {
  const { t } = useTheme();

  return (
    <nav className="bottom-nav" style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 10, background: t.surface, borderTop: `1px solid ${t.border}`, paddingBottom: "env(safe-area-inset-bottom)" }}>
      {NAV_ITEMS.map((item) => {
        const active = view === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            aria-current={active ? "page" : undefined}
            style={{
              flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
              padding: "12px 4px 10px", border: "none", background: "none", cursor: "pointer",
              color: active ? t.accent : t.textMuted,
              fontWeight: active ? 700 : 500, fontSize: 12, fontFamily: t.sans,
            }}
          >
            <Icon name={item.icon} size={24} />{item.label}
          </button>
        );
      })}
    </nav>
  );
}
