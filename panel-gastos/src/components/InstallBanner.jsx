import Icon from "./Icon";
import IconBadge from "./IconBadge";
import { useTheme } from "../hooks/useTheme";
import { ACCENT_BORDER } from "../theme/themes";

/** Dismissible "install this app" banner shown above the content. */
export default function InstallBanner({ isIOS, canInstall, onInstall, onDismiss }) {
  const { t, s } = useTheme();

  return (
    <div style={{ ...s.card, background: t.accentSoft, border: `1px solid ${ACCENT_BORDER}`, marginBottom: 16, display: "flex", alignItems: "flex-start", gap: 12 }}>
      <IconBadge icon="phone" background={t.surface} />
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>Instala esta app en tu teléfono</div>
        <div style={{ fontSize: 13, color: t.textSecondary, lineHeight: 1.5 }}>
          {isIOS ? (
            <>Toca el ícono de <Icon name="share" size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> Compartir abajo en Safari y elige <strong>"Agregar a inicio"</strong>. Se abrirá como una app, sin el navegador.</>
          ) : (
            <>Ábrela sin el navegador y con acceso directo desde tu pantalla de inicio.</>
          )}
        </div>
        {!isIOS && canInstall && (
          <button onClick={onInstall} style={{ ...s.primaryButton(false), marginTop: 10, padding: "8px 16px", fontSize: 13.5 }}>Instalar</button>
        )}
      </div>
      <button onClick={onDismiss} aria-label="Cerrar aviso de instalación" style={{ ...s.iconButton, color: t.textMuted, padding: 4, flexShrink: 0 }}>
        <Icon name="close" size={15} />
      </button>
    </div>
  );
}
