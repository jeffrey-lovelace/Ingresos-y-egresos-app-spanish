import IconBadge from "./IconBadge";
import { useTheme } from "../hooks/useTheme";

/** Card with an icon badge, a bold title, body text and optional actions. */
export default function InfoCard({ icon, badgeBackground, badgeColor, title, children, actions, style, bodyStyle }) {
  const { t, s } = useTheme();
  return (
    <div style={{ ...s.card, ...style }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <IconBadge icon={icon} background={badgeBackground} color={badgeColor} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>{title}</div>
          <div style={{ fontSize: 13.5, color: t.textSecondary, lineHeight: 1.5, ...bodyStyle }}>{children}</div>
          {actions}
        </div>
      </div>
    </div>
  );
}
