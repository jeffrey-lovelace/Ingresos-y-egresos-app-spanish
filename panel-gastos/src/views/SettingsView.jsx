import { useState, useRef, useEffect } from "react";
import Icon from "../components/Icon";
import InfoCard from "../components/InfoCard";
import { useTheme } from "../hooks/useTheme";
import { CURRENCIES, IMPORT_NOTICE_MS } from "../constants";
import { WARNING_BORDER, DANGER_BORDER } from "../theme/themes";
import { readBackupFile } from "../utils/storage";

export default function SettingsView({
  pwa,
  localCurrency, foreignCurrency, onLocalCurrencyChange, onForeignCurrencyChange, onSwapCurrencies,
  rateStr, onRateChange, exchangeRate,
  onExport, onImport, onReset,
}) {
  const { t, s } = useTheme();
  const usesBolivianos = localCurrency === "BOB" || foreignCurrency === "BOB";

  return (
    <div style={s.column}>
      {!pwa.isStandalone && (
        <InfoCard
          icon="phone"
          title="Instalar como app"
          bodyStyle={{ fontSize: 13, lineHeight: 1.6 }}
          actions={!pwa.isIOS && pwa.canInstall && (
            <button onClick={pwa.install} style={{ ...s.secondaryButton, marginTop: 10 }}>Instalar ahora</button>
          )}
        >
          {pwa.isIOS ? (
            <>En iPhone: toca <Icon name="share" size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> Compartir en Safari → <strong>"Agregar a inicio"</strong>.</>
          ) : (
            <>En Android/Chrome: menú (⋮) → <strong>"Instalar app"</strong> o "Agregar a pantalla de inicio". En computadora: ícono de instalar en la barra de direcciones.</>
          )}
          {" "}Se abre como app aparte, sin la barra del navegador.
        </InfoCard>
      )}

      <div style={s.card}>
        <div style={s.label}>Monedas</div>
        <div style={{ ...s.hint, marginBottom: 16 }}>
          Detectamos tu moneda local automáticamente la primera vez que abriste el panel (por tu ubicación aproximada). Ajusta o intercambia si no es correcta.
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <CurrencySelect id="foreign-currency" label="Extranjera" value={foreignCurrency} onChange={onForeignCurrencyChange} />
          <button
            onClick={onSwapCurrencies}
            aria-label="Intercambiar moneda local y extranjera"
            title="Intercambiar"
            style={{ display: "flex", alignItems: "center", justifyContent: "center", background: t.surfaceSubtle, border: `1px solid ${t.borderStrong}`, borderRadius: 8, color: t.textSecondary, cursor: "pointer", width: 36, height: 36, marginTop: 18 }}
          >
            <Icon name="swap" />
          </button>
          <CurrencySelect id="local-currency" label="Local" value={localCurrency} onChange={onLocalCurrencyChange} />
        </div>
      </div>

      <div style={s.card}>
        <div style={s.label}>Tipo de cambio</div>
        <div style={s.hint}>
          {usesBolivianos ? "Actualízalo cuando cambie el paralelo." : "Actualízalo cuando cambie el tipo de cambio."}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <label htmlFor="exchange-rate" style={{ fontSize: 13, color: t.textSecondary }}>1 {foreignCurrency} =</label>
          <input
            id="exchange-rate"
            type="number" inputMode="decimal" step="0.0001" min="0" placeholder="0.00"
            value={rateStr}
            onChange={(e) => onRateChange(e.target.value)}
            style={{ ...s.input, width: 130, fontSize: 18, fontWeight: 700, ...s.tabular }}
          />
          <span style={{ fontSize: 13, color: t.textSecondary }}>{localCurrency}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
          <button onClick={exchangeRate.fetchOfficialRate} disabled={exchangeRate.loading} style={{ ...s.secondaryButton, display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="refresh" size={14} />
            {exchangeRate.loading ? "Consultando…" : "Traer tasa oficial"}
          </button>
          {exchangeRate.updatedAt && !exchangeRate.error && (
            <span style={{ fontSize: 11.5, color: t.textMuted }}>Actualizada {exchangeRate.updatedAt}</span>
          )}
        </div>
        {exchangeRate.error && <div role="alert" style={{ marginTop: 8, fontSize: 12.5, color: t.bad }}>{exchangeRate.error}</div>}
        {localCurrency === "BOB" && (
          <div style={{ marginTop: 10, fontSize: 12, color: t.textMuted }}>La tasa oficial no refleja el paralelo boliviano — ajústala a mano si la usas.</div>
        )}
      </div>

      <InfoCard
        icon="alert"
        badgeBackground="rgba(237,161,0,0.18)"
        badgeColor={t.warningText}
        title="Dónde se guardan tus datos"
        style={{ background: t.warningSoft, border: `1px solid ${WARNING_BORDER}` }}
        bodyStyle={{ fontSize: 13, lineHeight: 1.6 }}
      >
        Todo se guarda únicamente en <strong style={{ color: t.text }}>este navegador, en este dispositivo</strong> — no hay cuenta ni nube. Eso significa que:
        <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
          <li>No verás tus gastos si abres el panel desde otro navegador, celular o computadora.</li>
          <li>Si borras el historial/datos de navegación o usas modo incógnito, los perderás.</li>
          <li>No hay copia de seguridad automática en ningún servidor.</li>
        </ul>
      </InfoCard>

      <BackupCard onExport={onExport} onImport={onImport} />

      <div style={{ ...s.card, borderColor: DANGER_BORDER }}>
        <div style={{ ...s.label, color: t.bad }}>Zona de riesgo</div>
        <div style={s.hint}>
          Borra todos los gastos, categorías y configuración guardados en este navegador. No se puede deshacer.
        </div>
        <button onClick={onReset} style={s.dangerButton}>Restablecer todos los datos</button>
      </div>
    </div>
  );
}

function CurrencySelect({ id, label, value, onChange }) {
  const { t, s } = useTheme();
  return (
    <div style={{ flex: 1, minWidth: 140 }}>
      <label htmlFor={id} style={{ display: "block", fontSize: 12, color: t.textMuted, marginBottom: 4 }}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} style={s.input}>
        {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
      </select>
    </div>
  );
}

/** Export / import of a JSON backup file. */
function BackupCard({ onExport, onImport }) {
  const { t, s } = useTheme();
  const fileInputRef = useRef(null);
  const [error, setError] = useState("");
  const [imported, setImported] = useState(false);

  // Hide the success message after a few seconds
  useEffect(() => {
    if (!imported) return;
    const timer = setTimeout(() => setImported(false), IMPORT_NOTICE_MS);
    return () => clearTimeout(timer);
  }, [imported]);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;
    try {
      const data = await readBackupFile(file);
      if (!window.confirm("Esto reemplazará todos tus datos actuales con los del archivo. ¿Continuar?")) return;
      onImport(data);
      setError("");
      setImported(true);
    } catch {
      setError("El archivo no es un respaldo válido de Panel de Gastos.");
    }
  };

  const buttonStyle = { ...s.secondaryButton, display: "flex", alignItems: "center", gap: 6 };

  return (
    <div style={s.card}>
      <div style={s.label}>Copia de seguridad</div>
      <div style={s.hint}>
        Descarga un archivo con todos tus gastos y configuración, para respaldarlo o pasarlo a otro dispositivo. Impórtalo aquí mismo cuando lo necesites.
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button onClick={onExport} style={buttonStyle}>
          <Icon name="download" size={14} />Exportar datos
        </button>
        <button onClick={() => fileInputRef.current?.click()} style={buttonStyle}>
          <Icon name="upload" size={14} />Importar datos
        </button>
        <input ref={fileInputRef} type="file" accept="application/json" onChange={handleFile} style={{ display: "none" }} />
      </div>
      {imported && <div role="status" style={{ marginTop: 10, fontSize: 12.5, color: t.good }}>Datos importados correctamente.</div>}
      {error && <div role="alert" style={{ marginTop: 10, fontSize: 12.5, color: t.bad }}>{error}</div>}
    </div>
  );
}
