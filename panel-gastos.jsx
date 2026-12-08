import { useState, useEffect, useMemo, useRef } from "react";

// ---------- Constantes ----------
const STORAGE_KEY = "panel-gastos-v1";

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

// Colores inspirados en los billetes bolivianos
const PALETA = ["#E8862E", "#4A7FC1", "#8C5FA8", "#4CAF7D", "#C94F4F", "#3FA8A0", "#C9A54F", "#7B8FA1"];

const CATEGORIAS_BASE = [
  { id: "comida", nombre: "Comida", color: "#E8862E" },
  { id: "transporte", nombre: "Transporte", color: "#4A7FC1" },
  { id: "vivienda", nombre: "Vivienda", color: "#8C5FA8" },
  { id: "gimnasio", nombre: "Gimnasio", color: "#4CAF7D" },
  { id: "ropa", nombre: "Ropa y calzado", color: "#C94F4F" },
  { id: "entretenimiento", nombre: "Entretenimiento", color: "#3FA8A0" },
  { id: "otros", nombre: "Otros", color: "#C9A54F" },
];

const hoyISO = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${dia}`;
};

const mesActual = () => hoyISO().slice(0, 7); // "YYYY-MM"

// ---------- Utilidades ----------
function fmt(monto, moneda) {
  const n = Number(monto) || 0;
  const s = n.toLocaleString("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return moneda === "USD" ? `$ ${s}` : `Bs ${s}`;
}

function convertir(monto, de, a, tasa) {
  if (de === a) return monto;
  if (!tasa || tasa <= 0) return null;
  return de === "USD" ? monto * tasa : monto / tasa;
}

export default function PanelGastos() {
  const [cargado, setCargado] = useState(false);
  const [gastos, setGastos] = useState([]);
  const [categorias, setCategorias] = useState(CATEGORIAS_BASE);
  const [tasaStr, setTasaStr] = useState("");
  const [monedaVista, setMonedaVista] = useState("BOB");
  const [mes, setMes] = useState(mesActual());
  const [presupuesto, setPresupuesto] = useState({ monto: "", moneda: "USD" });
  const [editandoPresupuesto, setEditandoPresupuesto] = useState(false);

  // Formulario
  const [form, setForm] = useState({ nombre: "", monto: "", moneda: "BOB", categoria: "comida", fecha: hoyISO() });
  const [editandoId, setEditandoId] = useState(null);
  const [nuevaCat, setNuevaCat] = useState("");
  const [mostrarNuevaCat, setMostrarNuevaCat] = useState(false);
  const formRef = useRef(null);

  const tasa = parseFloat(tasaStr) > 0 ? parseFloat(tasaStr) : null;

  // ---------- Persistencia ----------
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_KEY);
        if (res && res.value) {
          const d = JSON.parse(res.value);
          if (d.gastos) setGastos(d.gastos);
          if (d.categorias && d.categorias.length) setCategorias(d.categorias);
          if (d.tasaStr) setTasaStr(d.tasaStr);
          if (d.monedaVista) setMonedaVista(d.monedaVista);
          if (d.presupuesto) setPresupuesto(d.presupuesto);
        }
      } catch (e) {
        // Primera vez: no hay datos guardados todavía
      }
      setCargado(true);
    })();
  }, []);

  useEffect(() => {
    if (!cargado) return;
    (async () => {
      try {
        await window.storage.set(
          STORAGE_KEY,
          JSON.stringify({ gastos, categorias, tasaStr, monedaVista, presupuesto })
        );
      } catch (e) {
        console.error("No se pudo guardar", e);
      }
    })();
  }, [gastos, categorias, tasaStr, monedaVista, presupuesto, cargado]);

  // ---------- Derivados ----------
  const gastosDelMes = useMemo(
    () => gastos.filter((g) => (g.fecha || "").slice(0, 7) === mes).sort((a, b) => b.fecha.localeCompare(a.fecha)),
    [gastos, mes]
  );

  const totales = useMemo(() => {
    let bs = 0, usd = 0;
    for (const g of gastosDelMes) {
      if (g.moneda === "USD") usd += Number(g.monto) || 0;
      else bs += Number(g.monto) || 0;
    }
    const consolidado = tasa
      ? monedaVista === "BOB" ? bs + usd * tasa : usd + bs / tasa
      : null;
    return { bs, usd, consolidado };
  }, [gastosDelMes, tasa, monedaVista]);

  const porCategoria = useMemo(() => {
    if (!tasa) return [];
    const mapa = {};
    for (const g of gastosDelMes) {
      const val = convertir(Number(g.monto) || 0, g.moneda, monedaVista, tasa) || 0;
      mapa[g.categoria] = (mapa[g.categoria] || 0) + val;
    }
    return categorias
      .map((c) => ({ ...c, total: mapa[c.id] || 0 }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [gastosDelMes, tasa, monedaVista, categorias]);

  const presupuestoEnVista = useMemo(() => {
    const m = parseFloat(presupuesto.monto);
    if (!m || m <= 0) return null;
    return convertir(m, presupuesto.moneda, monedaVista, tasa);
  }, [presupuesto, monedaVista, tasa]);

  // ---------- Acciones ----------
  const cambiarMes = (delta) => {
    const [y, m] = mes.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setMes(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  };

  const guardarGasto = () => {
    const monto = parseFloat(form.monto);
    if (!monto || monto <= 0) return;
    const cat = categorias.find((c) => c.id === form.categoria) || categorias[0];
    const nombre = form.nombre.trim() || cat.nombre;
    if (editandoId) {
      setGastos((gs) => gs.map((g) => (g.id === editandoId ? { ...g, ...form, nombre, monto } : g)));
      setEditandoId(null);
    } else {
      setGastos((gs) => [...gs, { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...form, nombre, monto }]);
    }
    setForm((f) => ({ ...f, nombre: "", monto: "" }));
  };

  const editarGasto = (g) => {
    setEditandoId(g.id);
    setForm({ nombre: g.nombre, monto: String(g.monto), moneda: g.moneda, categoria: g.categoria, fecha: g.fecha });
    if (formRef.current) formRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setForm({ nombre: "", monto: "", moneda: "BOB", categoria: categorias[0]?.id || "otros", fecha: hoyISO() });
  };

  const eliminarGasto = (id) => {
    setGastos((gs) => gs.filter((g) => g.id !== id));
    if (editandoId === id) cancelarEdicion();
  };

  const agregarCategoria = () => {
    const nombre = nuevaCat.trim();
    if (!nombre) return;
    const id = "cat_" + Date.now().toString(36);
    const color = PALETA[categorias.length % PALETA.length];
    setCategorias((cs) => [...cs, { id, nombre, color }]);
    setForm((f) => ({ ...f, categoria: id }));
    setNuevaCat("");
    setMostrarNuevaCat(false);
  };

  // ---------- Estilos ----------
  const acento = monedaVista === "BOB" ? "#E8862E" : "#4CAF7D";
  const acentoSuave = monedaVista === "BOB" ? "rgba(232,134,46,0.14)" : "rgba(76,175,125,0.14)";

  const css = {
    fondo: "#0B1F18",
    tarjeta: "#12291F",
    borde: "rgba(242,239,230,0.09)",
    texto: "#F2EFE6",
    tenue: "#8FA396",
    mono: "ui-monospace, 'SF Mono', 'Cascadia Code', 'Roboto Mono', monospace",
    serif: "'Libre Baskerville', Georgia, 'Times New Roman', serif",
    sans: "-apple-system, 'Segoe UI', Roboto, sans-serif",
  };

  const [y, m] = mes.split("-").map(Number);
  const tituloMes = `${MESES[m - 1]} ${y}`;

  const inputBase = {
    background: "#0B1F18",
    border: `1px solid ${css.borde}`,
    borderRadius: 10,
    color: css.texto,
    padding: "10px 12px",
    fontSize: 15,
    fontFamily: css.sans,
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  };

  const btnMoneda = (activa) => ({
    flex: 1,
    padding: "8px 0",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
    fontFamily: css.mono,
    fontSize: 14,
    fontWeight: 700,
    letterSpacing: "0.04em",
    background: activa ? acento : "transparent",
    color: activa ? "#0B1F18" : css.tenue,
    transition: "all 0.2s ease",
  });

  if (!cargado) {
    return (
      <div style={{ minHeight: "100vh", background: css.fondo, display: "flex", alignItems: "center", justifyContent: "center", color: css.tenue, fontFamily: css.sans }}>
        Cargando tu panel…
      </div>
    );
  }

  // ---------- Donut ----------
  const C = 2 * Math.PI * 62;
  let acumulado = 0;
  const totalDonut = porCategoria.reduce((s, c) => s + c.total, 0);

  return (
    <div style={{ minHeight: "100vh", background: css.fondo, color: css.texto, fontFamily: css.sans, padding: "20px 14px 60px" }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>

        {/* Encabezado */}
        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <div style={{ fontFamily: css.mono, fontSize: 11, letterSpacing: "0.22em", color: css.tenue, textTransform: "uppercase", marginBottom: 6 }}>
            Libro de gastos
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <button onClick={() => cambiarMes(-1)} aria-label="Mes anterior" style={{ background: "none", border: `1px solid ${css.borde}`, borderRadius: 8, color: css.texto, width: 34, height: 34, cursor: "pointer", fontSize: 16 }}>‹</button>
            <h1 style={{ fontFamily: css.serif, fontSize: 26, fontWeight: 400, margin: 0, minWidth: 200 }}>{tituloMes}</h1>
            <button onClick={() => cambiarMes(1)} aria-label="Mes siguiente" style={{ background: "none", border: `1px solid ${css.borde}`, borderRadius: 8, color: css.texto, width: 34, height: 34, cursor: "pointer", fontSize: 16 }}>›</button>
          </div>
        </div>

        {/* Pizarra del tipo de cambio */}
        <div style={{ background: css.tarjeta, border: `1px solid ${css.borde}`, borderRadius: 16, padding: "16px 18px", marginBottom: 14, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, #E8862E, #4CAF7D)` }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ fontFamily: css.mono, fontSize: 10, letterSpacing: "0.18em", color: css.tenue, textTransform: "uppercase" }}>Tipo de cambio</div>
              <div style={{ fontSize: 12, color: css.tenue, marginTop: 2 }}>Actualízalo cuando cambie el paralelo</div>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontFamily: css.mono, fontSize: 14, color: css.tenue }}>1 US$ =</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={tasaStr}
                onChange={(e) => setTasaStr(e.target.value)}
                style={{ ...inputBase, width: 110, fontFamily: css.mono, fontSize: 22, fontWeight: 700, textAlign: "right", padding: "6px 10px", color: tasa ? css.texto : css.tenue }}
              />
              <span style={{ fontFamily: css.mono, fontSize: 14, color: css.tenue }}>Bs</span>
            </div>
          </div>
          {!tasa && (
            <div style={{ marginTop: 10, fontSize: 13, color: "#E8B23E", background: "rgba(232,178,62,0.1)", borderRadius: 8, padding: "8px 12px" }}>
              Ingresa el tipo de cambio para ver el total consolidado y el desglose por categoría.
            </div>
          )}
        </div>

        {/* Selector de moneda de vista */}
        <div style={{ display: "flex", gap: 4, background: css.tarjeta, border: `1px solid ${css.borde}`, borderRadius: 10, padding: 4, marginBottom: 14 }}>
          <button onClick={() => setMonedaVista("BOB")} style={btnMoneda(monedaVista === "BOB")}>Ver en Bs</button>
          <button onClick={() => setMonedaVista("USD")} style={btnMoneda(monedaVista === "USD")}>Ver en US$</button>
        </div>

        {/* Total del mes */}
        <div style={{ background: css.tarjeta, border: `1px solid ${css.borde}`, borderRadius: 16, padding: "20px 18px", marginBottom: 14, textAlign: "center" }}>
          <div style={{ fontFamily: css.mono, fontSize: 10, letterSpacing: "0.18em", color: css.tenue, textTransform: "uppercase", marginBottom: 8 }}>
            Total del mes
          </div>
          {tasa ? (
            <div style={{ fontFamily: css.mono, fontSize: 38, fontWeight: 700, color: acento, lineHeight: 1 }}>
              {fmt(totales.consolidado, monedaVista)}
            </div>
          ) : (
            <div style={{ fontFamily: css.mono, fontSize: 24, fontWeight: 700, lineHeight: 1.5 }}>
              {fmt(totales.bs, "BOB")}<br />
              <span style={{ color: css.tenue, fontSize: 14 }}>+</span> {fmt(totales.usd, "USD")}
            </div>
          )}
          {tasa && (totales.bs > 0 || totales.usd > 0) && (
            <div style={{ fontSize: 12.5, color: css.tenue, marginTop: 8, fontFamily: css.mono }}>
              {fmt(totales.bs, "BOB")} en bolivianos · {fmt(totales.usd, "USD")} en dólares
            </div>
          )}

          {/* Presupuesto */}
          <div style={{ marginTop: 16, borderTop: `1px solid ${css.borde}`, paddingTop: 14 }}>
            {editandoPresupuesto ? (
              <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", flexWrap: "wrap" }}>
                <input
                  type="number" inputMode="decimal" min="0" placeholder="Monto"
                  value={presupuesto.monto}
                  onChange={(e) => setPresupuesto((p) => ({ ...p, monto: e.target.value }))}
                  style={{ ...inputBase, width: 120, fontFamily: css.mono }}
                />
                <select
                  value={presupuesto.moneda}
                  onChange={(e) => setPresupuesto((p) => ({ ...p, moneda: e.target.value }))}
                  style={{ ...inputBase, width: 90 }}
                >
                  <option value="BOB">Bs</option>
                  <option value="USD">US$</option>
                </select>
                <button onClick={() => setEditandoPresupuesto(false)} style={{ ...inputBase, width: "auto", cursor: "pointer", background: acento, color: "#0B1F18", fontWeight: 700, border: "none" }}>
                  Listo
                </button>
              </div>
            ) : presupuestoEnVista ? (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: css.tenue, marginBottom: 6, fontFamily: css.mono }}>
                  <span>Presupuesto: {fmt(presupuestoEnVista, monedaVista)}</span>
                  <button onClick={() => setEditandoPresupuesto(true)} style={{ background: "none", border: "none", color: css.tenue, cursor: "pointer", textDecoration: "underline", fontSize: 12, fontFamily: css.sans, padding: 0 }}>
                    Editar
                  </button>
                </div>
                <div style={{ height: 10, background: "#0B1F18", borderRadius: 6, overflow: "hidden", border: `1px solid ${css.borde}` }}>
                  <div style={{
                    height: "100%",
                    width: `${Math.min(100, ((totales.consolidado || 0) / presupuestoEnVista) * 100)}%`,
                    background: (totales.consolidado || 0) > presupuestoEnVista ? "#C94F4F" : acento,
                    borderRadius: 6,
                    transition: "width 0.4s ease",
                  }} />
                </div>
                <div style={{ fontSize: 12, color: (totales.consolidado || 0) > presupuestoEnVista ? "#E07070" : css.tenue, marginTop: 6 }}>
                  {(totales.consolidado || 0) > presupuestoEnVista
                    ? `Excediste el presupuesto por ${fmt((totales.consolidado || 0) - presupuestoEnVista, monedaVista)}`
                    : `Te quedan ${fmt(presupuestoEnVista - (totales.consolidado || 0), monedaVista)} este mes`}
                </div>
              </div>
            ) : (
              <button onClick={() => setEditandoPresupuesto(true)} style={{ background: "none", border: `1px dashed ${css.borde}`, borderRadius: 8, color: css.tenue, cursor: "pointer", padding: "8px 16px", fontSize: 13, fontFamily: css.sans }}>
                + Definir presupuesto mensual
              </button>
            )}
          </div>
        </div>

        {/* Desglose por categoría */}
        {tasa && porCategoria.length > 0 && (
          <div style={{ background: css.tarjeta, border: `1px solid ${css.borde}`, borderRadius: 16, padding: "20px 18px", marginBottom: 14 }}>
            <div style={{ fontFamily: css.mono, fontSize: 10, letterSpacing: "0.18em", color: css.tenue, textTransform: "uppercase", marginBottom: 16 }}>
              Desglose por categoría
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center", justifyContent: "center" }}>
              <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Gráfico de gastos por categoría">
                <circle cx="80" cy="80" r="62" fill="none" stroke="#0B1F18" strokeWidth="22" />
                {porCategoria.map((c) => {
                  const frac = c.total / totalDonut;
                  const seg = (
                    <circle
                      key={c.id}
                      cx="80" cy="80" r="62" fill="none"
                      stroke={c.color} strokeWidth="22"
                      strokeDasharray={`${Math.max(frac * C - 2, 0.5)} ${C}`}
                      strokeDashoffset={-acumulado * C}
                      transform="rotate(-90 80 80)"
                      strokeLinecap="butt"
                      style={{ transition: "stroke-dasharray 0.4s ease" }}
                    />
                  );
                  acumulado += frac;
                  return seg;
                })}
                <text x="80" y="76" textAnchor="middle" fill={css.texto} fontSize="13" fontFamily={css.mono} fontWeight="700">
                  {monedaVista === "USD" ? "$" : "Bs"}
                </text>
                <text x="80" y="94" textAnchor="middle" fill={css.tenue} fontSize="11" fontFamily={css.mono}>
                  {totalDonut.toLocaleString("es-BO", { maximumFractionDigits: 0 })}
                </text>
              </svg>
              <div style={{ flex: 1, minWidth: 220 }}>
                {porCategoria.map((c) => (
                  <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: c.color, flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: 14 }}>{c.nombre}</span>
                    <span style={{ fontFamily: css.mono, fontSize: 13.5, fontWeight: 600 }}>{fmt(c.total, monedaVista)}</span>
                    <span style={{ fontFamily: css.mono, fontSize: 11.5, color: css.tenue, width: 38, textAlign: "right" }}>
                      {Math.round((c.total / totalDonut) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Formulario */}
        <div ref={formRef} style={{ background: css.tarjeta, border: `1px solid ${editandoId ? acento : css.borde}`, borderRadius: 16, padding: "18px", marginBottom: 14, transition: "border-color 0.2s" }}>
          <div style={{ fontFamily: css.mono, fontSize: 10, letterSpacing: "0.18em", color: editandoId ? acento : css.tenue, textTransform: "uppercase", marginBottom: 14 }}>
            {editandoId ? "Editando gasto" : "Agregar gasto"}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <input
              placeholder="Descripción (opcional)"
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              style={{ ...inputBase, gridColumn: "1 / -1" }}
            />
            <input
              type="number" inputMode="decimal" min="0" step="0.01"
              placeholder="Monto"
              value={form.monto}
              onChange={(e) => setForm((f) => ({ ...f, monto: e.target.value }))}
              onKeyDown={(e) => e.key === "Enter" && guardarGasto()}
              style={{ ...inputBase, fontFamily: css.mono, fontSize: 17 }}
            />
            <div style={{ display: "flex", gap: 4, background: "#0B1F18", border: `1px solid ${css.borde}`, borderRadius: 10, padding: 4 }}>
              {["BOB", "USD"].map((mo) => (
                <button
                  key={mo}
                  onClick={() => setForm((f) => ({ ...f, moneda: mo }))}
                  style={{
                    flex: 1, border: "none", borderRadius: 7, cursor: "pointer",
                    fontFamily: css.mono, fontWeight: 700, fontSize: 13,
                    background: form.moneda === mo ? (mo === "BOB" ? "#E8862E" : "#4CAF7D") : "transparent",
                    color: form.moneda === mo ? "#0B1F18" : css.tenue,
                    transition: "all 0.15s",
                  }}
                >
                  {mo === "BOB" ? "Bs" : "US$"}
                </button>
              ))}
            </div>
            <select
              value={form.categoria}
              onChange={(e) => {
                if (e.target.value === "__nueva__") { setMostrarNuevaCat(true); return; }
                setForm((f) => ({ ...f, categoria: e.target.value }));
              }}
              style={inputBase}
            >
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              <option value="__nueva__">+ Nueva categoría…</option>
            </select>
            <input
              type="date"
              value={form.fecha}
              onChange={(e) => setForm((f) => ({ ...f, fecha: e.target.value }))}
              style={{ ...inputBase, colorScheme: "dark" }}
            />
          </div>

          {mostrarNuevaCat && (
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <input
                placeholder="Nombre de la categoría"
                value={nuevaCat}
                onChange={(e) => setNuevaCat(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && agregarCategoria()}
                style={inputBase}
                autoFocus
              />
              <button onClick={agregarCategoria} style={{ ...inputBase, width: "auto", cursor: "pointer", background: acento, color: "#0B1F18", fontWeight: 700, border: "none", whiteSpace: "nowrap" }}>
                Crear
              </button>
              <button onClick={() => { setMostrarNuevaCat(false); setNuevaCat(""); }} style={{ ...inputBase, width: "auto", cursor: "pointer", whiteSpace: "nowrap" }}>
                Cancelar
              </button>
            </div>
          )}

          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button
              onClick={guardarGasto}
              disabled={!(parseFloat(form.monto) > 0)}
              style={{
                flex: 1, padding: "12px 0", borderRadius: 10, border: "none",
                cursor: parseFloat(form.monto) > 0 ? "pointer" : "not-allowed",
                background: parseFloat(form.monto) > 0 ? acento : "rgba(143,163,150,0.15)",
                color: parseFloat(form.monto) > 0 ? "#0B1F18" : css.tenue,
                fontWeight: 700, fontSize: 15, fontFamily: css.sans,
                transition: "all 0.2s",
              }}
            >
              {editandoId ? "Guardar cambios" : "Agregar gasto"}
            </button>
            {editandoId && (
              <button onClick={cancelarEdicion} style={{ padding: "12px 18px", borderRadius: 10, border: `1px solid ${css.borde}`, background: "transparent", color: css.texto, cursor: "pointer", fontSize: 14 }}>
                Cancelar
              </button>
            )}
          </div>
        </div>

        {/* Lista de gastos */}
        <div style={{ background: css.tarjeta, border: `1px solid ${css.borde}`, borderRadius: 16, padding: "18px" }}>
          <div style={{ fontFamily: css.mono, fontSize: 10, letterSpacing: "0.18em", color: css.tenue, textTransform: "uppercase", marginBottom: 14 }}>
            Movimientos · {gastosDelMes.length}
          </div>
          {gastosDelMes.length === 0 ? (
            <div style={{ textAlign: "center", color: css.tenue, padding: "24px 0", fontSize: 14 }}>
              Sin gastos registrados en {tituloMes.toLowerCase()}.<br />Agrega el primero arriba.
            </div>
          ) : (
            gastosDelMes.map((g) => {
              const cat = categorias.find((c) => c.id === g.categoria);
              const conv = convertir(Number(g.monto), g.moneda, monedaVista, tasa);
              return (
                <div key={g.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: `1px solid ${css.borde}` }}>
                  <span style={{ width: 4, alignSelf: "stretch", borderRadius: 2, background: cat?.color || "#7B8FA1", flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.nombre}</div>
                    <div style={{ fontSize: 12, color: css.tenue }}>
                      {cat?.nombre || "Otros"} · {g.fecha.slice(8, 10)}/{g.fecha.slice(5, 7)}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: css.mono, fontSize: 14.5, fontWeight: 700 }}>{fmt(g.monto, g.moneda)}</div>
                    {g.moneda !== monedaVista && conv != null && (
                      <div style={{ fontFamily: css.mono, fontSize: 11.5, color: css.tenue }}>≈ {fmt(conv, monedaVista)}</div>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button onClick={() => editarGasto(g)} aria-label={`Editar ${g.nombre}`} title="Editar" style={{ background: "none", border: "none", cursor: "pointer", color: css.tenue, fontSize: 15, padding: 4 }}>✎</button>
                    <button onClick={() => eliminarGasto(g.id)} aria-label={`Eliminar ${g.nombre}`} title="Eliminar" style={{ background: "none", border: "none", cursor: "pointer", color: "#C94F4F", fontSize: 15, padding: 4 }}>×</button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div style={{ textAlign: "center", fontSize: 11.5, color: css.tenue, marginTop: 18, fontFamily: css.mono }}>
          Tus datos se guardan automáticamente en este panel.
        </div>
      </div>
    </div>
  );
}
