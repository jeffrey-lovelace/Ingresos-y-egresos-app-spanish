import Icon from "./Icon";
import { useTheme } from "../hooks/useTheme";

/** Rounded square with an icon, used at the start of info cards. */
export default function IconBadge({ icon, background, color }) {
  const { t } = useTheme();
  return (
    <span style={{ width: 34, height: 34, borderRadius: 9, background: background ?? t.accentSoft, color: color ?? t.accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <Icon name={icon} size={17} />
    </span>
  );
}
