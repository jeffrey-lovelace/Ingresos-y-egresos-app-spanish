import { useTheme } from "../hooks/useTheme";
import { CONTACT_URL } from "../constants";

export default function Footer() {
  const { t } = useTheme();
  return (
    <footer style={{ textAlign: "center", fontSize: 11.5, color: t.textMuted, marginTop: 24 }}>
      Tus datos se guardan solo en este navegador y dispositivo — no se sincronizan entre dispositivos ni tienen respaldo en la nube.
      <br />
      <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" style={{ color: t.textMuted, marginTop: 4, display: "inline-block" }}>
        Contacto · LinkedIn
      </a>
    </footer>
  );
}
