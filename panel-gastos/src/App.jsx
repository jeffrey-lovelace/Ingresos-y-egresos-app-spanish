import { useState, useEffect, useMemo, useRef } from "react";

// ---------- Icons (line SVGs, no emojis) ----------
const ICON_PATHS = {
  resumen: <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>,
  gastos: <><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></>,
  categorias: <><path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z" /><line x1="7" y1="7" x2="7.01" y2="7" /></>,
  ajustes: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" /></>,
  sol: <><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></>,
  luna: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />,
  chevronIzq: <polyline points="15 18 9 12 15 6" />,
  chevronDer: <polyline points="9 18 15 12 9 6" />,
  editar: <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />,
  eliminar: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
  refrescar: <><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></>,
  intercambiar: <><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></>,
  sugerencias: <><path d="M9 18h6" /><path d="M10 22h4" /><path d="M12 2a7 7 0 0 0-4 12.9c.6.4 1 1.2 1 2.1h6c0-.9.4-1.7 1-2.1A7 7 0 0 0 12 2Z" /></>,
  tendenciaArriba: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>,
  alerta: <><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  telefono: <><rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></>,
  compartir: <><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></>,
  mas: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
  descargar: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>,
  subir: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></>,
  buscar: <><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>,
  repetir: <><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></>,
};

function Icon({ nombre, size = 16, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, ...style }} aria-hidden="true">
      {ICON_PATHS[nombre]}
    </svg>
  );
}

// ---------- Constants ----------
const STORAGE_KEY = "panel-gastos-v1";

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

// Validated categorical palette (fixed order, not arbitrarily cycled — see dataviz skill)
// Both arrays map index to index: the dark version is the same hue re-stepped for dark surfaces.
const PALETA = ["#eb6834", "#2a78d6", "#008300", "#1baf7a", "#e87ba4", "#eda100", "#4a3aa7", "#e34948"];
const PALETA_OSCURA = ["#d95926", "#3987e5", "#008300", "#199e70", "#d55181", "#c98500", "#9085e9", "#e66767"];

// Currencies available for manual selection
const MONEDAS = [
  { code: "BOB", nombre: "Boliviano (Bs)" },
  { code: "USD", nombre: "Dólar estadounidense (US$)" },
  { code: "EUR", nombre: "Euro (€)" },
  { code: "ARS", nombre: "Peso argentino" },
  { code: "BRL", nombre: "Real brasileño" },
  { code: "CLP", nombre: "Peso chileno" },
  { code: "COP", nombre: "Peso colombiano" },
  { code: "MXN", nombre: "Peso mexicano" },
  { code: "PEN", nombre: "Sol peruano" },
  { code: "PYG", nombre: "Guaraní paraguayo" },
  { code: "UYU", nombre: "Peso uruguayo" },
  { code: "VES", nombre: "Bolívar venezolano" },
  { code: "GTQ", nombre: "Quetzal guatemalteco" },
  { code: "HNL", nombre: "Lempira hondureño" },
  { code: "NIO", nombre: "Córdoba nicaragüense" },
  { code: "CRC", nombre: "Colón costarricense" },
  { code: "PAB", nombre: "Balboa panameño" },
  { code: "DOP", nombre: "Peso dominicano" },
  { code: "GBP", nombre: "Libra esterlina" },
  { code: "CAD", nombre: "Dólar canadiense" },
  { code: "CHF", nombre: "Franco suizo" },
];

// Maps region (from the browser language) to local currency, for auto-detection
const REGION_A_MONEDA = {
  BO: "BOB", AR: "ARS", BR: "BRL", CL: "CLP", CO: "COP", MX: "MXN", PE: "PEN",
  PY: "PYG", UY: "UYU", VE: "VES", EC: "USD", GT: "GTQ", HN: "HNL", NI: "NIO",
  CR: "CRC", PA: "PAB", DO: "DOP", US: "USD", ES: "EUR", GB: "GBP", CA: "CAD",
  CH: "CHF", DE: "EUR", FR: "EUR", IT: "EUR", PT: "EUR",
};

const localeUsuario = (typeof navigator !== "undefined" && navigator.language) || "es-BO";

function detectarMonedaLocal() {
  const region = localeUsuario.split("-")[1]?.toUpperCase();
  return REGION_A_MONEDA[region] || "USD";
}

const CATEGORIAS_BASE = [
  { id: "comida", nombre: "Comida", color: PALETA[0] },
  { id: "transporte", nombre: "Transporte", color: PALETA[1] },
  { id: "vivienda", nombre: "Vivienda", color: PALETA[2] },
  { id: "gimnasio", nombre: "Gimnasio", color: PALETA[3] },
  { id: "ropa", nombre: "Ropa y calzado", color: PALETA[4] },
  { id: "entretenimiento", nombre: "Entretenimiento", color: PALETA[5] },
  { id: "otros", nombre: "Otros", color: PALETA[6] },
];

const NAV = [
  { id: "resumen", nombre: "Resumen", icono: "resumen" },
  { id: "gastos", nombre: "Gastos", icono: "gastos" },
  { id: "sugerencias", nombre: "Sugerencias", icono: "sugerencias" },
  { id: "categorias", nombre: "Categorías", icono: "categorias" },
  { id: "ajustes", nombre: "Ajustes", icono: "ajustes" },
];

const hoyISO = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${dia}`;
};

const mesActual = () => hoyISO().slice(0, 7); // "YYYY-MM"

// ---------- Utilities ----------
function fmt(monto, moneda) {
  const n = Number(monto) || 0;
  try {
    return new Intl.NumberFormat(localeUsuario, {
      style: "currency",
      currency: moneda || "USD",
      currencyDisplay: "narrowSymbol",
    }).format(n);
  } catch {
    return `${moneda} ${n.toFixed(2)}`;
  }
}

function simbolo(moneda) {
  try {
    const parts = new Intl.NumberFormat(localeUsuario, {
      style: "currency",
      currency: moneda || "USD",
      currencyDisplay: "narrowSymbol",
    }).formatToParts(0);
    const p = parts.find((x) => x.type === "currency");
    return p ? p.value : moneda;
  } catch {
    return moneda;
  }
}

// "de"/"a" are currency codes; converts using the foreign currency as the rate pivot
function convertir(monto, de, a, tasa, monedaExtranjera) {
  if (de === a) return monto;
  if (!tasa || tasa <= 0) return null;
  return de === monedaExtranjera ? monto * tasa : monto / tasa;
}

// ---------- Design tokens (validated neutral palette, light + dark) ----------
const TEMA_CLARO = {
  pagina: "#f9f9f7",
  superficie: "#ffffff",
  superficieSutil: "#fcfcfb",
  borde: "rgba(11,11,11,0.10)",
  bordeFuerte: "rgba(11,11,11,0.16)",
  texto: "#0b0b0b",
  textoSec: "#52514e",
  textoMuted: "#898781",
  grid: "#e1e0d9",
  acento: "#2a78d6",
  acentoSuave: "rgba(42,120,214,0.10)",
  bien: "#0ca30c",
  mal: "#d03b3b",
  malSuave: "rgba(208,59,59,0.08)",
  aviso: "#eda100",
  avisoSuave: "rgba(237,161,0,0.10)",
  avisoTexto: "#7a5400",
  sans: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
};

const TEMA_OSCURO = {
  pagina: "#0d0d0d",
  superficie: "#1a1a19",
  superficieSutil: "#161615",
  borde: "rgba(255,255,255,0.10)",
  bordeFuerte: "rgba(255,255,255,0.18)",
  texto: "#ffffff",
  textoSec: "#c3c2b7",
  textoMuted: "#898781",
  grid: "#2c2c2a",
  acento: "#3987e5",
  acentoSuave: "rgba(57,135,229,0.16)",
  bien: "#0ca30c",
  mal: "#e66767",
  malSuave: "rgba(230,103,103,0.12)",
  aviso: "#c98500",
  avisoSuave: "rgba(201,133,0,0.16)",
  avisoTexto: "#e6b64d",
  sans: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
};

export default function PanelGastos() {
  const [cargado, setCargado] = useState(false);
  const [vista, setVista] = useState("resumen");
  const [modoOscuro, setModoOscuro] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  const [gastos, setGastos] = useState([]);
  const [categorias, setCategorias] = useState(CATEGORIAS_BASE);
  const [tasaStr, setTasaStr] = useState("");
  const [monedaLocal, setMonedaLocal] = useState(detectarMonedaLocal);
  const [monedaExtranjera, setMonedaExtranjera] = useState(() => (detectarMonedaLocal() === "USD" ? "EUR" : "USD"));
  const [monedaVista, setMonedaVista] = useState(detectarMonedaLocal);
  const [mes, setMes] = useState(mesActual());
  const [presupuesto, setPresupuesto] = useState(() => ({ monto: "", moneda: detectarMonedaLocal() === "USD" ? "EUR" : "USD" }));
  const [editandoPresupuesto, setEditandoPresupuesto] = useState(false);

  // Form
  const [form, setForm] = useState(() => ({ nombre: "", monto: "", moneda: detectarMonedaLocal(), categoria: "comida", fecha: hoyISO(), recurrente: false }));
  const [editandoId, setEditandoId] = useState(null);
  const [nuevaCat, setNuevaCat] = useState("");
  const [mostrarNuevaCat, setMostrarNuevaCat] = useState(false);
  const [cargandoTasa, setCargandoTasa] = useState(false);
  const [errorTasa, setErrorTasa] = useState("");
  const [tasaActualizada, setTasaActualizada] = useState("");
  const [avisoCategorias, setAvisoCategorias] = useState("");
  const [promptInstalacion, setPromptInstalacion] = useState(null);
  const [bannerInstalarCerrado, setBannerInstalarCerrado] = useState(true);
  const [gastoEliminado, setGastoEliminado] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [errorImportar, setErrorImportar] = useState("");
  const [importOk, setImportOk] = useState(false);
  const formRef = useRef(null);
  const fileInputRef = useRef(null);

  const esIOS = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const esStandalone = typeof window !== "undefined" && (window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true);
  const mostrarBannerInstalar = !esStandalone && !bannerInstalarCerrado && (esIOS || promptInstalacion);

  useEffect(() => {
    setBannerInstalarCerrado(localStorage.getItem("panel-gastos-instalar-cerrado") === "1");
    const handler = (e) => { e.preventDefault(); setPromptInstalacion(e); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const cerrarBannerInstalar = () => {
    setBannerInstalarCerrado(true);
    localStorage.setItem("panel-gastos-instalar-cerrado", "1");
  };

  const instalarApp = async () => {
    if (!promptInstalacion) return;
    promptInstalacion.prompt();
    await promptInstalacion.userChoice;
    setPromptInstalacion(null);
    cerrarBannerInstalar();
  };

  const tasa = parseFloat(tasaStr) > 0 ? parseFloat(tasaStr) : null;

  const traerTasaOficial = async () => {
    setCargandoTasa(true);
    setErrorTasa("");
    try {
      const res = await fetch(`https://open.er-api.com/v6/latest/${monedaExtranjera}`);
      const data = await res.json();
      const valor = data?.rates?.[monedaLocal];
      if (data.result !== "success" || !valor) throw new Error("Moneda no disponible");
      setTasaStr(String(Math.round(valor * 10000) / 10000));
      setTasaActualizada(new Date().toLocaleString(localeUsuario, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }));
    } catch (e) {
      setErrorTasa("No se pudo obtener la tasa oficial. Revisa tu conexión.");
    } finally {
      setCargandoTasa(false);
    }
  };

  // ---------- Persistence ----------
  useEffect(() => {
    let teniaMonedaGuardada = false;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.gastos) setGastos(d.gastos);
        if (d.categorias && d.categorias.length) setCategorias(d.categorias);
        if (d.tasaStr) setTasaStr(d.tasaStr);
        if (d.monedaLocal) { setMonedaLocal(d.monedaLocal); teniaMonedaGuardada = true; }
        if (d.monedaExtranjera) setMonedaExtranjera(d.monedaExtranjera);
        if (d.monedaVista) setMonedaVista(d.monedaVista);
        if (d.presupuesto) setPresupuesto(d.presupuesto);
        if (typeof d.modoOscuro === "boolean") setModoOscuro(d.modoOscuro);
      }
    } catch (e) {
      // First time: no saved data yet
    }
    setCargado(true);

    // First visit: refine the language-detected local currency with the actual IP location,
    // since the browser language doesn't always match the country.
    if (!teniaMonedaGuardada) {
      fetch("https://ipwho.is/")
        .then((r) => r.json())
        .then((d) => {
          const local = d?.success && REGION_A_MONEDA[d.country_code] ? REGION_A_MONEDA[d.country_code] : null;
          if (!local) return;
          setMonedaLocal(local);
          setMonedaExtranjera(local === "USD" ? "EUR" : "USD");
          setMonedaVista((v) => (v === "USD" && local !== "USD" ? local : v));
          setForm((f) => ({ ...f, moneda: local }));
          setPresupuesto((p) => ({ ...p, moneda: local === "USD" ? "EUR" : "USD" }));
        })
        .catch(() => {
          // Offline or API blocked: keep the browser-language detection.
        });
    }
  }, []);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ gastos, categorias, tasaStr, monedaLocal, monedaExtranjera, monedaVista, presupuesto, modoOscuro })
      );
    } catch (e) {
      console.error("No se pudo guardar", e);
    }
  }, [gastos, categorias, tasaStr, monedaLocal, monedaExtranjera, monedaVista, presupuesto, modoOscuro, cargado]);

  useEffect(() => {
    document.documentElement.style.colorScheme = modoOscuro ? "dark" : "light";
  }, [modoOscuro]);

  const colorCategoria = (colorClaro) => {
    const idx = PALETA.indexOf(colorClaro);
    return idx >= 0 && modoOscuro ? PALETA_OSCURA[idx] : colorClaro;
  };

  // ---------- Derived values ----------
  const gastosDelMes = useMemo(
    () => gastos.filter((g) => (g.fecha || "").slice(0, 7) === mes).sort((a, b) => b.fecha.localeCompare(a.fecha)),
    [gastos, mes]
  );

  const gastosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return gastosDelMes.filter((g) => {
      if (filtroCategoria !== "todas" && g.categoria !== filtroCategoria) return false;
      if (texto && !g.nombre.toLowerCase().includes(texto)) return false;
      return true;
    });
  }, [gastosDelMes, busqueda, filtroCategoria]);

  const totales = useMemo(() => {
    let local = 0, extranjera = 0;
    for (const g of gastosDelMes) {
      if (g.moneda === monedaExtranjera) extranjera += Number(g.monto) || 0;
      else local += Number(g.monto) || 0;
    }
    const consolidado = tasa
      ? monedaVista === monedaLocal ? local + extranjera * tasa : extranjera + local / tasa
      : null;
    return { local, extranjera, consolidado };
  }, [gastosDelMes, tasa, monedaVista, monedaLocal, monedaExtranjera]);

  const porCategoria = useMemo(() => {
    if (!tasa) return [];
    const mapa = {};
    for (const g of gastosDelMes) {
      const val = convertir(Number(g.monto) || 0, g.moneda, monedaVista, tasa, monedaExtranjera) || 0;
      mapa[g.categoria] = (mapa[g.categoria] || 0) + val;
    }
    return categorias
      .map((c) => ({ ...c, total: mapa[c.id] || 0 }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [gastosDelMes, tasa, monedaVista, categorias, monedaExtranjera]);

  const presupuestoEnVista = useMemo(() => {
    const m = parseFloat(presupuesto.monto);
    if (!m || m <= 0) return null;
    return convertir(m, presupuesto.moneda, monedaVista, tasa, monedaExtranjera);
  }, [presupuesto, monedaVista, tasa, monedaExtranjera]);

  const conteoPorCategoria = useMemo(() => {
    const mapa = {};
    for (const g of gastos) mapa[g.categoria] = (mapa[g.categoria] || 0) + 1;
    return mapa;
  }, [gastos]);

  // ---------- Suggestions (computed from the user's own data, no external AI) ----------
  const totalesCategoriaDe = (lista) => {
    const mapa = {};
    for (const g of lista) {
      const val = convertir(Number(g.monto) || 0, g.moneda, monedaVista, tasa, monedaExtranjera) || 0;
      mapa[g.categoria] = (mapa[g.categoria] || 0) + val;
    }
    return mapa;
  };

  const mesAnteriorStr = useMemo(() => {
    const [y2, m2] = mes.split("-").map(Number);
    const d = new Date(y2, m2 - 2, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }, [mes]);

  const gastosMesAnterior = useMemo(
    () => gastos.filter((g) => (g.fecha || "").slice(0, 7) === mesAnteriorStr),
    [gastos, mesAnteriorStr]
  );

  const ritmoGasto = useMemo(() => {
    if (!tasa || mes !== mesActual() || totales.consolidado == null) return null;
    const [y2, m2] = mes.split("-").map(Number);
    const diasDelMes = new Date(y2, m2, 0).getDate();
    const diaActual = new Date().getDate();
    if (diaActual < 3) return null; // too early in the month to project
    const proyeccion = (totales.consolidado / diaActual) * diasDelMes;
    return { diaActual, diasDelMes, proyeccion };
  }, [tasa, mes, totales.consolidado]);

  const categoriaDominante = useMemo(() => {
    if (!porCategoria.length) return null;
    const total = porCategoria.reduce((s, c) => s + c.total, 0);
    const top = porCategoria[0];
    const pct = total > 0 ? top.total / total : 0;
    return pct >= 0.35 ? { ...top, pct } : null;
  }, [porCategoria]);

  const comparativaMesAnterior = useMemo(() => {
    if (!tasa || gastosMesAnterior.length === 0) return [];
    const actual = totalesCategoriaDe(gastosDelMes);
    const anterior = totalesCategoriaDe(gastosMesAnterior);
    return categorias
      .map((c) => {
        const a = actual[c.id] || 0;
        const b = anterior[c.id] || 0;
        if (b <= 0 || a <= 0) return null;
        const deltaPct = (a - b) / b;
        return { ...c, actual: a, anterior: b, deltaPct };
      })
      .filter((x) => x && x.deltaPct >= 0.2)
      .sort((a, b) => b.deltaPct - a.deltaPct)
      .slice(0, 3);
  }, [tasa, gastosDelMes, gastosMesAnterior, categorias, monedaVista, monedaExtranjera]);

  const haySugerencias = Boolean(ritmoGasto || categoriaDominante || comparativaMesAnterior.length > 0);

  const historial6Meses = useMemo(() => {
    if (!tasa) return [];
    const [ay, am] = mes.split("-").map(Number);
    const resultado = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(ay, am - 1 - i, 1);
      const clave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const total = gastos
        .filter((g) => (g.fecha || "").slice(0, 7) === clave)
        .reduce((s, g) => s + (convertir(Number(g.monto) || 0, g.moneda, monedaVista, tasa, monedaExtranjera) || 0), 0);
      resultado.push({ clave, label: MESES[d.getMonth()].slice(0, 3), total, esActual: clave === mes });
    }
    return resultado;
  }, [gastos, mes, tasa, monedaVista, monedaExtranjera]);

  const mostrarGrafico6Meses = historial6Meses.filter((m) => m.total > 0).length >= 2;

  // ---------- Actions ----------
  const cambiarMes = (delta) => {
    const [y, m] = mes.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setMes(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  };

  const irAFormulario = () => {
    setVista("gastos");
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const guardarGasto = () => {
    const monto = parseFloat(form.monto);
    if (!monto || monto <= 0) return;
    const cat = categorias.find((c) => c.id === form.categoria) || categorias[0];
    const nombre = form.nombre.trim() || cat.nombre;
    if (editandoId) {
      setGastos((gs) => gs.map((g) => (g.id === editandoId
        ? { ...g, nombre, monto, moneda: form.moneda, categoria: form.categoria, fecha: form.fecha }
        : g)));
      setEditandoId(null);
    } else {
      const serieId = form.recurrente ? "serie_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) : null;
      setGastos((gs) => [...gs, {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        nombre, monto, moneda: form.moneda, categoria: form.categoria, fecha: form.fecha,
        recurrente: !!form.recurrente, serieId,
      }]);
    }
    setForm((f) => ({ ...f, nombre: "", monto: "", recurrente: false }));
  };

  const editarGasto = (g) => {
    setEditandoId(g.id);
    setForm((f) => ({ ...f, nombre: g.nombre, monto: String(g.monto), moneda: g.moneda, categoria: g.categoria, fecha: g.fecha }));
    setVista("gastos");
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setForm((f) => ({ ...f, nombre: "", monto: "", moneda: monedaLocal, categoria: categorias[0]?.id || "otros", fecha: hoyISO(), recurrente: false }));
  };

  const eliminarGasto = (id) => {
    const gasto = gastos.find((g) => g.id === id);
    setGastos((gs) => gs.filter((g) => g.id !== id));
    if (editandoId === id) cancelarEdicion();
    if (gasto) {
      setGastoEliminado((prev) => {
        if (prev?.timeoutId) clearTimeout(prev.timeoutId);
        const timeoutId = setTimeout(() => setGastoEliminado(null), 6000);
        return { gasto, timeoutId };
      });
    }
  };

  const deshacerEliminar = () => {
    if (!gastoEliminado) return;
    clearTimeout(gastoEliminado.timeoutId);
    setGastos((gs) => [...gs, gastoEliminado.gasto]);
    setGastoEliminado(null);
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

  const eliminarCategoria = (id) => {
    if ((conteoPorCategoria[id] || 0) > 0) {
      setAvisoCategorias("Esa categoría tiene gastos registrados — no se puede eliminar. Reasígnalos primero.");
      return;
    }
    if (categorias.length <= 1) {
      setAvisoCategorias("Debe quedar al menos una categoría.");
      return;
    }
    setAvisoCategorias("");
    setCategorias((cs) => cs.filter((c) => c.id !== id));
  };

  const restablecerDatos = () => {
    if (!window.confirm("Esto borrará todos tus gastos, categorías y configuración guardados en este navegador. ¿Continuar?")) return;
    localStorage.removeItem(STORAGE_KEY);
    setGastos([]);
    setCategorias(CATEGORIAS_BASE);
    setTasaStr("");
    setPresupuesto({ monto: "", moneda: monedaExtranjera });
  };

  // Automatically creates the next installment of each recurring expense if the current real month doesn't have one yet
  useEffect(() => {
    if (!cargado) return;
    const actual = mesActual();
    setGastos((gs) => {
      const ultimoPorSerie = {};
      for (const g of gs) {
        if (!g.recurrente || !g.serieId) continue;
        const gm = (g.fecha || "").slice(0, 7);
        if (!ultimoPorSerie[g.serieId] || gm > ultimoPorSerie[g.serieId].fecha.slice(0, 7)) {
          ultimoPorSerie[g.serieId] = g;
        }
      }
      const nuevos = [];
      Object.values(ultimoPorSerie).forEach((ultimo, i) => {
        const ultimoMes = ultimo.fecha.slice(0, 7);
        if (ultimoMes >= actual) return;
        const dia = Number(ultimo.fecha.slice(8, 10)) || 1;
        const [ay, am] = actual.split("-").map(Number);
        const diasMes = new Date(ay, am, 0).getDate();
        const fecha = `${actual}-${String(Math.min(dia, diasMes)).padStart(2, "0")}`;
        nuevos.push({ ...ultimo, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + i, fecha });
      });
      return nuevos.length ? [...gs, ...nuevos] : gs;
    });
  }, [cargado]);

  const exportarDatos = () => {
    const datos = { gastos, categorias, tasaStr, monedaLocal, monedaExtranjera, monedaVista, presupuesto, modoOscuro, exportadoEn: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `panel-gastos-${hoyISO()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importarDatos = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(String(reader.result));
        if (!Array.isArray(d.gastos)) throw new Error("Formato inválido");
        if (!window.confirm("Esto reemplazará todos tus datos actuales con los del archivo. ¿Continuar?")) return;
        setGastos(d.gastos || []);
        if (d.categorias?.length) setCategorias(d.categorias);
        if (d.tasaStr) setTasaStr(d.tasaStr);
        if (d.monedaLocal) setMonedaLocal(d.monedaLocal);
        if (d.monedaExtranjera) setMonedaExtranjera(d.monedaExtranjera);
        if (d.monedaVista) setMonedaVista(d.monedaVista);
        if (d.presupuesto) setPresupuesto(d.presupuesto);
        if (typeof d.modoOscuro === "boolean") setModoOscuro(d.modoOscuro);
        setErrorImportar("");
        setImportOk(true);
        setTimeout(() => setImportOk(false), 4000);
      } catch (err) {
        setErrorImportar("El archivo no es un respaldo válido de Panel de Gastos.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // ---------- Shared styles ----------
  const t = modoOscuro ? TEMA_OSCURO : TEMA_CLARO;
  const [y, m] = mes.split("-").map(Number);
  const tituloMes = `${MESES[m - 1]} ${y}`;

  const card = { background: t.superficie, border: `1px solid ${t.borde}`, borderRadius: 14, padding: "20px", boxShadow: "0 1px 2px rgba(11,11,11,0.04)" };
  const label = { fontSize: 11, letterSpacing: "0.08em", color: t.textoMuted, textTransform: "uppercase", fontWeight: 600 };
  const inputBase = {
    background: t.superficie,
    border: `1px solid ${t.bordeFuerte}`,
    borderRadius: 10,
    color: t.texto,
    padding: "10px 12px",
    fontSize: 14.5,
    fontFamily: t.sans,
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  };
  const btnPrimario = (disabled) => ({
    padding: "11px 18px", borderRadius: 10, border: "none", cursor: disabled ? "not-allowed" : "pointer",
    background: disabled ? t.grid : t.acento, color: disabled ? t.textoMuted : "#ffffff",
    fontWeight: 600, fontSize: 14.5, fontFamily: t.sans, transition: "background 0.15s",
  });
  const btnSecundario = { padding: "11px 16px", borderRadius: 10, border: `1px solid ${t.bordeFuerte}`, background: t.superficie, color: t.texto, cursor: "pointer", fontSize: 14, fontFamily: t.sans };
  const btnPeligro = { padding: "10px 14px", borderRadius: 10, border: `1px solid ${t.mal}`, background: t.malSuave, color: t.mal, cursor: "pointer", fontSize: 13.5, fontFamily: t.sans, fontWeight: 600 };
  const tabular = { fontVariantNumeric: "tabular-nums" };

  if (!cargado) {
    return (
      <div style={{ minHeight: "100vh", background: t.pagina, display: "flex", alignItems: "center", justifyContent: "center", color: t.textoMuted, fontFamily: t.sans }}>
        Cargando tu panel…
      </div>
    );
  }

  // ---------- Donut ----------
  const C = 2 * Math.PI * 62;
  let acumulado = 0;
  const totalDonut = porCategoria.reduce((s, c) => s + c.total, 0);

  const MonthSwitcher = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 20 }}>
      <button onClick={() => cambiarMes(-1)} aria-label="Mes anterior" style={{ display: "flex", alignItems: "center", justifyContent: "center", background: t.superficie, border: `1px solid ${t.bordeFuerte}`, borderRadius: 8, color: t.texto, width: 32, height: 32, cursor: "pointer" }}><Icon nombre="chevronIzq" /></button>
      <h1 style={{ fontFamily: t.sans, fontSize: 20, fontWeight: 700, margin: 0, minWidth: 160, textAlign: "center", color: t.texto }}>{tituloMes}</h1>
      <button onClick={() => cambiarMes(1)} aria-label="Mes siguiente" style={{ display: "flex", alignItems: "center", justifyContent: "center", background: t.superficie, border: `1px solid ${t.bordeFuerte}`, borderRadius: 8, color: t.texto, width: 32, height: 32, cursor: "pointer" }}><Icon nombre="chevronDer" /></button>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: t.pagina, color: t.texto, fontFamily: t.sans }}>
      {/* Top bar */}
      <div style={{ position: "sticky", top: 0, zIndex: 10, background: t.superficie, borderBottom: `1px solid ${t.borde}` }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, minHeight: 58 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 15.5 }}>
            <span style={{ width: 26, height: 26, borderRadius: 7, background: t.acento, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>$</span>
            Panel de Gastos
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <nav className="top-nav" style={{ gap: 2 }}>
              {NAV.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setVista(n.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "8px 12px", borderRadius: 8, border: "none", cursor: "pointer",
                    background: vista === n.id ? t.acentoSuave : "transparent",
                    color: vista === n.id ? t.acento : t.textoSec,
                    fontWeight: vista === n.id ? 700 : 500, fontSize: 13.5, fontFamily: t.sans,
                  }}
                >
                  <Icon nombre={n.icono} />{n.nombre}
                </button>
              ))}
            </nav>
            <button
              onClick={() => setModoOscuro((v) => !v)}
              aria-label={modoOscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              title={modoOscuro ? "Modo claro" : "Modo oscuro"}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 8, border: `1px solid ${t.bordeFuerte}`, background: t.superficieSutil, color: t.textoSec, cursor: "pointer", flexShrink: 0 }}
            >
              <Icon nombre={modoOscuro ? "sol" : "luna"} />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom bar — mobile only */}
      <nav className="bottom-nav" style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 10, background: t.superficie, borderTop: `1px solid ${t.borde}`, paddingBottom: "env(safe-area-inset-bottom)" }}>
        {NAV.map((n) => (
          <button
            key={n.id}
            onClick={() => setVista(n.id)}
            style={{
              flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
              padding: "12px 4px 10px", border: "none", background: "none", cursor: "pointer",
              color: vista === n.id ? t.acento : t.textoMuted,
              fontWeight: vista === n.id ? 700 : 500, fontSize: 12, fontFamily: t.sans,
            }}
          >
            <Icon nombre={n.icono} size={24} />{n.nombre}
          </button>
        ))}
      </nav>

      <div className="page-content" style={{ maxWidth: 1120, margin: "0 auto", padding: "24px 24px 0" }}>
        {mostrarBannerInstalar && (
          <div style={{ ...card, background: t.acentoSuave, border: `1px solid rgba(42,120,214,0.3)`, marginBottom: 16, display: "flex", alignItems: "flex-start", gap: 12 }}>
            <span style={{ width: 34, height: 34, borderRadius: 9, background: t.superficie, color: t.acento, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon nombre="telefono" size={17} />
            </span>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>Instala esta app en tu teléfono</div>
              <div style={{ fontSize: 13, color: t.textoSec, lineHeight: 1.5 }}>
                {esIOS ? (
                  <>Toca el ícono de <Icon nombre="compartir" size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> Compartir abajo en Safari y elige <strong>"Agregar a inicio"</strong>. Se abrirá como una app, sin el navegador.</>
                ) : (
                  <>Ábrela sin el navegador y con acceso directo desde tu pantalla de inicio.</>
                )}
              </div>
              {!esIOS && promptInstalacion && (
                <button onClick={instalarApp} style={{ ...btnPrimario(false), marginTop: 10, padding: "8px 16px", fontSize: 13.5 }}>Instalar</button>
              )}
            </div>
            <button onClick={cerrarBannerInstalar} aria-label="Cerrar aviso de instalación" style={{ display: "flex", background: "none", border: "none", cursor: "pointer", color: t.textoMuted, padding: 4, flexShrink: 0 }}>
              <Icon nombre="eliminar" size={15} />
            </button>
          </div>
        )}

        {MonthSwitcher}

        {/* ---------------- SUMMARY ---------------- */}
        {vista === "resumen" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {!tasa && (
              <div style={{ ...card, background: t.avisoSuave, border: `1px solid rgba(237,161,0,0.3)`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13.5, color: t.avisoTexto }}>Configura el tipo de cambio para ver el total consolidado y el desglose por categoría.</span>
                <button onClick={() => setVista("ajustes")} style={{ ...btnSecundario, background: t.superficie, whiteSpace: "nowrap" }}>Ir a Ajustes</button>
              </div>
            )}

            {/* Display currency selector */}
            <div style={{ display: "flex", gap: 4, background: t.superficieSutil, border: `1px solid ${t.borde}`, borderRadius: 10, padding: 4, alignSelf: "flex-start" }}>
              <button onClick={() => setMonedaVista(monedaLocal)} style={{ padding: "7px 16px", borderRadius: 7, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13, fontFamily: t.sans, background: monedaVista === monedaLocal ? t.superficie : "transparent", color: monedaVista === monedaLocal ? t.texto : t.textoMuted, boxShadow: monedaVista === monedaLocal ? "0 1px 2px rgba(11,11,11,0.08)" : "none" }}>{monedaLocal}</button>
              <button onClick={() => setMonedaVista(monedaExtranjera)} style={{ padding: "7px 16px", borderRadius: 7, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13, fontFamily: t.sans, background: monedaVista === monedaExtranjera ? t.superficie : "transparent", color: monedaVista === monedaExtranjera ? t.texto : t.textoMuted, boxShadow: monedaVista === monedaExtranjera ? "0 1px 2px rgba(11,11,11,0.08)" : "none" }}>{monedaExtranjera}</button>
            </div>

            <div className="grid-2">
            {/* Monthly total */}
            <div style={{ ...card, textAlign: "center" }}>
              <div style={label}>Total del mes</div>
              {tasa ? (
                <div style={{ ...tabular, fontSize: 40, fontWeight: 700, color: t.texto, lineHeight: 1.15, marginTop: 6 }}>
                  {fmt(totales.consolidado, monedaVista)}
                </div>
              ) : (
                <div style={{ ...tabular, fontSize: 22, fontWeight: 700, lineHeight: 1.6, marginTop: 6 }}>
                  {fmt(totales.local, monedaLocal)}
                  <span style={{ color: t.textoMuted, fontSize: 14, margin: "0 6px" }}>+</span>
                  {fmt(totales.extranjera, monedaExtranjera)}
                </div>
              )}
              {tasa && (totales.local > 0 || totales.extranjera > 0) && (
                <div style={{ ...tabular, fontSize: 12.5, color: t.textoSec, marginTop: 8 }}>
                  {fmt(totales.local, monedaLocal)} en {monedaLocal} · {fmt(totales.extranjera, monedaExtranjera)} en {monedaExtranjera}
                </div>
              )}

              {/* Budget */}
              <div style={{ marginTop: 18, borderTop: `1px solid ${t.borde}`, paddingTop: 16, textAlign: "left" }}>
                {editandoPresupuesto ? (
                  <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", flexWrap: "wrap" }}>
                    <input
                      type="number" inputMode="decimal" min="0" placeholder="Monto"
                      value={presupuesto.monto}
                      onChange={(e) => setPresupuesto((p) => ({ ...p, monto: e.target.value }))}
                      style={{ ...inputBase, width: 120 }}
                    />
                    <select
                      value={presupuesto.moneda}
                      onChange={(e) => setPresupuesto((p) => ({ ...p, moneda: e.target.value }))}
                      style={{ ...inputBase, width: 90 }}
                    >
                      <option value={monedaLocal}>{monedaLocal}</option>
                      <option value={monedaExtranjera}>{monedaExtranjera}</option>
                    </select>
                    <button onClick={() => setEditandoPresupuesto(false)} style={btnPrimario(false)}>Listo</button>
                  </div>
                ) : presupuestoEnVista ? (
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: t.textoSec, marginBottom: 6 }}>
                      <span>Presupuesto: <strong style={tabular}>{fmt(presupuestoEnVista, monedaVista)}</strong></span>
                      <button onClick={() => setEditandoPresupuesto(true)} style={{ background: "none", border: "none", color: t.acento, cursor: "pointer", fontSize: 12.5, fontFamily: t.sans, padding: 0, fontWeight: 600 }}>
                        Editar
                      </button>
                    </div>
                    <div style={{ height: 8, background: t.grid, borderRadius: 6, overflow: "hidden" }}>
                      <div style={{
                        height: "100%",
                        width: `${Math.min(100, ((totales.consolidado || 0) / presupuestoEnVista) * 100)}%`,
                        background: (totales.consolidado || 0) > presupuestoEnVista ? t.mal : t.bien,
                        borderRadius: 6,
                        transition: "width 0.4s ease",
                      }} />
                    </div>
                    <div style={{ fontSize: 12, color: (totales.consolidado || 0) > presupuestoEnVista ? t.mal : t.textoSec, marginTop: 6 }}>
                      {(totales.consolidado || 0) > presupuestoEnVista
                        ? `Excediste el presupuesto por ${fmt((totales.consolidado || 0) - presupuestoEnVista, monedaVista)}`
                        : `Te quedan ${fmt(presupuestoEnVista - (totales.consolidado || 0), monedaVista)} este mes`}
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setEditandoPresupuesto(true)} style={{ background: "none", border: `1px dashed ${t.bordeFuerte}`, borderRadius: 8, color: t.textoSec, cursor: "pointer", padding: "8px 16px", fontSize: 13, fontFamily: t.sans, width: "100%" }}>
                    + Definir presupuesto mensual
                  </button>
                )}
              </div>
            </div>

            {/* Breakdown by category */}
            {tasa && porCategoria.length > 0 && (
              <div style={card}>
                <div style={{ ...label, marginBottom: 18 }}>Desglose por categoría</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center", justifyContent: "center" }}>
                  <svg width="150" height="150" viewBox="0 0 160 160" role="img" aria-label="Gráfico de gastos por categoría">
                    <circle cx="80" cy="80" r="62" fill="none" stroke={t.grid} strokeWidth="20" />
                    {porCategoria.map((c) => {
                      const frac = c.total / totalDonut;
                      const seg = (
                        <circle
                          key={c.id}
                          cx="80" cy="80" r="62" fill="none"
                          stroke={colorCategoria(c.color)} strokeWidth="20"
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
                    <text x="80" y="76" textAnchor="middle" fill={t.texto} fontSize="13" fontFamily={t.sans} fontWeight="700">
                      {simbolo(monedaVista)}
                    </text>
                    <text x="80" y="94" textAnchor="middle" fill={t.textoMuted} fontSize="11" fontFamily={t.sans} style={tabular}>
                      {totalDonut.toLocaleString(localeUsuario, { maximumFractionDigits: 0 })}
                    </text>
                  </svg>
                  <div style={{ flex: 1, minWidth: 220 }}>
                    {porCategoria.map((c) => (
                      <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 11 }}>
                        <span style={{ width: 10, height: 10, borderRadius: 3, background: colorCategoria(c.color), flexShrink: 0 }} />
                        <span style={{ flex: 1, fontSize: 14 }}>{c.nombre}</span>
                        <span style={{ ...tabular, fontSize: 13.5, fontWeight: 600 }}>{fmt(c.total, monedaVista)}</span>
                        <span style={{ ...tabular, fontSize: 11.5, color: t.textoMuted, width: 38, textAlign: "right" }}>
                          {Math.round((c.total / totalDonut) * 100)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            </div>

            {/* Recent transactions */}
            <div style={card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div style={label}>Movimientos recientes</div>
                <button onClick={() => setVista("gastos")} style={{ background: "none", border: "none", color: t.acento, cursor: "pointer", fontSize: 12.5, fontFamily: t.sans, fontWeight: 600, padding: 0 }}>Ver todos →</button>
              </div>
              {gastosDelMes.length === 0 ? (
                <div style={{ textAlign: "center", color: t.textoMuted, padding: "20px 0", fontSize: 14 }}>
                  Sin gastos en {tituloMes.toLowerCase()}.
                  <div style={{ marginTop: 10 }}>
                    <button onClick={irAFormulario} style={btnPrimario(false)}>+ Agregar gasto</button>
                  </div>
                </div>
              ) : (
                gastosDelMes.slice(0, 5).map((g) => {
                  const cat = categorias.find((c) => c.id === g.categoria);
                  return (
                    <div key={g.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", borderBottom: `1px solid ${t.borde}` }}>
                      <span style={{ width: 8, height: 8, borderRadius: 4, background: cat ? colorCategoria(cat.color) : t.textoMuted, flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 5 }}>
                        <span style={{ fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.nombre}</span>
                        {g.recurrente && <span title="Gasto recurrente" style={{ color: t.textoMuted, display: "flex", flexShrink: 0 }}><Icon nombre="repetir" size={11} /></span>}
                      </div>
                      <div style={{ ...tabular, fontSize: 14, fontWeight: 600 }}>{fmt(g.monto, g.moneda)}</div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Descriptive content — helps search engines find the app */}
            <div style={{ ...card, background: t.superficieSutil }}>
              <div style={{ ...label, marginBottom: 10 }}>Acerca de este panel</div>
              <p style={{ fontSize: 13, color: t.textoSec, lineHeight: 1.6, margin: 0 }}>
                Panel de Gastos es una herramienta gratuita para llevar el control de tus gastos mensuales, pensada para
                quienes manejan dinero en más de una moneda — por ejemplo, ingresos en dólares y gastos en la moneda
                local de tu país. Permite registrar cada gasto en la moneda en la que lo pagaste, actualizar el tipo de
                cambio cuando cambie, definir un presupuesto mensual y ver un desglose visual por categoría. Todos los
                datos se guardan solo en tu navegador — no requiere registro ni cuenta.
              </p>
            </div>
          </div>
        )}

        {/* ---------------- EXPENSES ---------------- */}
        {vista === "gastos" && (
          <div className="grid-2 grid-2--gastos">
            <div ref={formRef} style={{ ...card, border: `1px solid ${editandoId ? t.acento : t.borde}` }}>
              <div style={{ ...label, color: editandoId ? t.acento : t.textoMuted, marginBottom: 14 }}>
                {editandoId ? "Editando gasto" : "Agregar gasto"}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <input
                  placeholder="Descripción (opcional)"
                  value={form.nombre}
                  onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                  style={{ ...inputBase, gridColumn: "1 / -1", minWidth: 0 }}
                />
                <input
                  type="number" inputMode="decimal" min="0" step="0.01"
                  placeholder="Monto"
                  value={form.monto}
                  onChange={(e) => setForm((f) => ({ ...f, monto: e.target.value }))}
                  onKeyDown={(e) => e.key === "Enter" && guardarGasto()}
                  style={{ ...inputBase, fontSize: 16, fontWeight: 600, minWidth: 0 }}
                />
                <div style={{ display: "flex", gap: 4, background: t.superficieSutil, border: `1px solid ${t.borde}`, borderRadius: 10, padding: 4, minWidth: 0 }}>
                  {[monedaLocal, monedaExtranjera].map((mo) => (
                    <button
                      key={mo}
                      onClick={() => setForm((f) => ({ ...f, moneda: mo }))}
                      style={{
                        flex: 1, border: "none", borderRadius: 7, cursor: "pointer",
                        fontWeight: 700, fontSize: 13, fontFamily: t.sans,
                        background: form.moneda === mo ? t.acento : "transparent",
                        color: form.moneda === mo ? "#ffffff" : t.textoMuted,
                        transition: "all 0.15s",
                      }}
                    >
                      {mo}
                    </button>
                  ))}
                </div>
                <select
                  value={form.categoria}
                  onChange={(e) => {
                    if (e.target.value === "__nueva__") { setVista("categorias"); return; }
                    setForm((f) => ({ ...f, categoria: e.target.value }));
                  }}
                  style={{ ...inputBase, minWidth: 0 }}
                >
                  {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  <option value="__nueva__">+ Nueva categoría…</option>
                </select>
                <input
                  type="date"
                  value={form.fecha}
                  onChange={(e) => setForm((f) => ({ ...f, fecha: e.target.value }))}
                  style={{ ...inputBase, minWidth: 0 }}
                />
              </div>

              {!editandoId && (
                <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: 13, color: t.textoSec, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={!!form.recurrente}
                    onChange={(e) => setForm((f) => ({ ...f, recurrente: e.target.checked }))}
                    style={{ width: 16, height: 16, accentColor: t.acento, cursor: "pointer" }}
                  />
                  Repetir este gasto cada mes
                </label>
              )}

              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                <button onClick={guardarGasto} disabled={!(parseFloat(form.monto) > 0)} style={{ ...btnPrimario(!(parseFloat(form.monto) > 0)), flex: 1 }}>
                  {editandoId ? "Guardar cambios" : "Agregar gasto"}
                </button>
                {editandoId && (
                  <button onClick={cancelarEdicion} style={btnSecundario}>Cancelar</button>
                )}
              </div>
            </div>

            <div style={card}>
              <div style={{ ...label, marginBottom: 14 }}>Movimientos · {gastosFiltrados.length}{gastosFiltrados.length !== gastosDelMes.length ? ` de ${gastosDelMes.length}` : ""}</div>

              {gastosDelMes.length > 0 && (
                <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 140, position: "relative" }}>
                    <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: t.textoMuted, display: "flex" }}>
                      <Icon nombre="buscar" size={14} />
                    </span>
                    <input
                      placeholder="Buscar por nombre…"
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      style={{ ...inputBase, paddingLeft: 32, fontSize: 13.5 }}
                    />
                  </div>
                  <select
                    value={filtroCategoria}
                    onChange={(e) => setFiltroCategoria(e.target.value)}
                    style={{ ...inputBase, width: "auto", minWidth: 130, fontSize: 13.5 }}
                  >
                    <option value="todas">Todas las categorías</option>
                    {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>
              )}

              {gastosDelMes.length === 0 ? (
                <div style={{ textAlign: "center", color: t.textoMuted, padding: "24px 0", fontSize: 14 }}>
                  Sin gastos registrados en {tituloMes.toLowerCase()}.<br />Agrega el primero arriba.
                </div>
              ) : gastosFiltrados.length === 0 ? (
                <div style={{ textAlign: "center", color: t.textoMuted, padding: "24px 0", fontSize: 14 }}>
                  Ningún gasto coincide con tu búsqueda.
                </div>
              ) : (
                gastosFiltrados.map((g) => {
                  const cat = categorias.find((c) => c.id === g.categoria);
                  const conv = convertir(Number(g.monto), g.moneda, monedaVista, tasa, monedaExtranjera);
                  return (
                    <div key={g.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: `1px solid ${t.borde}` }}>
                      <span style={{ width: 4, alignSelf: "stretch", borderRadius: 2, background: cat ? colorCategoria(cat.color) : t.textoMuted, flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                          <div style={{ fontSize: 14.5, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.nombre}</div>
                          {g.recurrente && <span title="Gasto recurrente" style={{ color: t.textoMuted, display: "flex", flexShrink: 0 }}><Icon nombre="repetir" size={12} /></span>}
                        </div>
                        <div style={{ fontSize: 12, color: t.textoMuted }}>
                          {cat?.nombre || "Otros"} · {g.fecha.slice(8, 10)}/{g.fecha.slice(5, 7)}
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ ...tabular, fontSize: 14.5, fontWeight: 700 }}>{fmt(g.monto, g.moneda)}</div>
                        {g.moneda !== monedaVista && conv != null && (
                          <div style={{ ...tabular, fontSize: 11.5, color: t.textoMuted }}>≈ {fmt(conv, monedaVista)}</div>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: 2 }}>
                        <button onClick={() => editarGasto(g)} aria-label={`Editar ${g.nombre}`} title="Editar" style={{ display: "flex", background: "none", border: "none", cursor: "pointer", color: t.textoMuted, padding: 6 }}><Icon nombre="editar" size={15} /></button>
                        <button onClick={() => eliminarGasto(g.id)} aria-label={`Eliminar ${g.nombre}`} title="Eliminar" style={{ display: "flex", background: "none", border: "none", cursor: "pointer", color: t.mal, padding: 6 }}><Icon nombre="eliminar" size={15} /></button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ---------------- SUGGESTIONS ---------------- */}
        {vista === "sugerencias" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {!tasa ? (
              <div style={{ ...card, background: t.avisoSuave, border: `1px solid rgba(237,161,0,0.3)`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13.5, color: t.avisoTexto }}>Configura el tipo de cambio para ver sugerencias sobre tus gastos.</span>
                <button onClick={() => setVista("ajustes")} style={{ ...btnSecundario, background: t.superficie, whiteSpace: "nowrap" }}>Ir a Ajustes</button>
              </div>
            ) : !haySugerencias && !mostrarGrafico6Meses ? (
              <div style={{ ...card, textAlign: "center", color: t.textoMuted, fontSize: 14 }}>
                Todavía no hay suficientes datos para generar sugerencias. Registra más gastos este mes y del mes anterior para ver comparaciones y proyecciones aquí.
              </div>
            ) : (
              <>
                {mostrarGrafico6Meses && (
                  <div style={card}>
                    <div style={{ ...label, marginBottom: 18 }}>Tendencia de los últimos 6 meses</div>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
                      {historial6Meses.map((m) => {
                        const maxTotal = Math.max(...historial6Meses.map((x) => x.total), 1);
                        const alturaPx = Math.max(Math.round((m.total / maxTotal) * 110), m.total > 0 ? 6 : 2);
                        return (
                          <div key={m.clave} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                            <div style={{ ...tabular, fontSize: 10, color: t.textoMuted, minHeight: 14 }}>
                              {m.total > 0 ? Math.round(m.total).toLocaleString(localeUsuario) : ""}
                            </div>
                            <div style={{ width: "100%", maxWidth: 34, height: alturaPx, background: m.esActual ? t.acento : t.grid, borderRadius: "4px 4px 0 0", transition: "height 0.3s ease" }} />
                            <div style={{ fontSize: 11, color: m.esActual ? t.acento : t.textoMuted, fontWeight: m.esActual ? 700 : 500 }}>{m.label}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {ritmoGasto && (
                  <div style={card}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                      <span style={{ width: 34, height: 34, borderRadius: 9, background: t.acentoSuave, color: t.acento, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <Icon nombre="tendenciaArriba" size={17} />
                      </span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>Ritmo de gasto de este mes</div>
                        <div style={{ fontSize: 13.5, color: t.textoSec, lineHeight: 1.5 }}>
                          Llevas gastado {fmt(totales.consolidado, monedaVista)} en {ritmoGasto.diaActual} de {ritmoGasto.diasDelMes} días.
                          Si sigues a este ritmo, terminarías el mes cerca de <strong style={{ ...tabular, color: t.texto }}>{fmt(ritmoGasto.proyeccion, monedaVista)}</strong>.
                          {presupuestoEnVista && ritmoGasto.proyeccion > presupuestoEnVista && (
                            <span style={{ color: t.mal }}> Eso excedería tu presupuesto de {fmt(presupuestoEnVista, monedaVista)}.</span>
                          )}
                          {presupuestoEnVista && ritmoGasto.proyeccion <= presupuestoEnVista && (
                            <span style={{ color: t.bien }}> Vas dentro de tu presupuesto de {fmt(presupuestoEnVista, monedaVista)}.</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {categoriaDominante && (
                  <div style={card}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                      <span style={{ width: 34, height: 34, borderRadius: 9, background: t.avisoSuave, color: t.avisoTexto, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <Icon nombre="alerta" size={17} />
                      </span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>Gasto concentrado en una categoría</div>
                        <div style={{ fontSize: 13.5, color: t.textoSec, lineHeight: 1.5 }}>
                          <strong style={{ color: t.texto }}>{categoriaDominante.nombre}</strong> representa el {Math.round(categoriaDominante.pct * 100)}% de tu gasto este mes ({fmt(categoriaDominante.total, monedaVista)}). Vale la pena revisar si hay algo que puedas ajustar ahí.
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {comparativaMesAnterior.map((c) => (
                  <div key={c.id} style={card}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                      <span style={{ width: 34, height: 34, borderRadius: 9, background: t.malSuave, color: t.mal, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <Icon nombre="tendenciaArriba" size={17} />
                      </span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>Subió tu gasto en {c.nombre}</div>
                        <div style={{ fontSize: 13.5, color: t.textoSec, lineHeight: 1.5 }}>
                          Gastaste {fmt(c.actual, monedaVista)} este mes en {c.nombre.toLowerCase()}, un <strong style={{ color: t.mal }}>{Math.round(c.deltaPct * 100)}% más</strong> que el mes pasado ({fmt(c.anterior, monedaVista)}).
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* ---------------- CATEGORIES ---------------- */}
        {vista === "categorias" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={card}>
              <div style={{ ...label, marginBottom: 14 }}>Tus categorías</div>
              {categorias.map((c) => (
                <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${t.borde}` }}>
                  <span style={{ width: 14, height: 14, borderRadius: 4, background: colorCategoria(c.color), flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: 14.5, fontWeight: 600 }}>{c.nombre}</div>
                  <div style={{ fontSize: 12.5, color: t.textoMuted }}>{conteoPorCategoria[c.id] || 0} gasto{(conteoPorCategoria[c.id] || 0) === 1 ? "" : "s"}</div>
                  <button onClick={() => eliminarCategoria(c.id)} aria-label={`Eliminar categoría ${c.nombre}`} title="Eliminar" style={{ display: "flex", background: "none", border: "none", cursor: "pointer", color: t.mal, padding: 6 }}><Icon nombre="eliminar" size={15} /></button>
                </div>
              ))}
              {avisoCategorias && (
                <div style={{ marginTop: 12, fontSize: 13, color: t.mal, background: t.malSuave, borderRadius: 8, padding: "8px 12px" }}>{avisoCategorias}</div>
              )}
            </div>

            <div style={card}>
              <div style={{ ...label, marginBottom: 14 }}>Nueva categoría</div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  placeholder="Nombre de la categoría"
                  value={nuevaCat}
                  onChange={(e) => setNuevaCat(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && agregarCategoria()}
                  style={inputBase}
                />
                <button onClick={agregarCategoria} style={btnPrimario(!nuevaCat.trim())} disabled={!nuevaCat.trim()}>Crear</button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------- SETTINGS ---------------- */}
        {vista === "ajustes" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {!esStandalone && (
              <div style={card}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <span style={{ width: 34, height: 34, borderRadius: 9, background: t.acentoSuave, color: t.acento, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon nombre="telefono" size={17} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>Instalar como app</div>
                    <div style={{ fontSize: 13, color: t.textoSec, lineHeight: 1.6 }}>
                      {esIOS ? (
                        <>En iPhone: toca <Icon nombre="compartir" size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> Compartir en Safari → <strong>"Agregar a inicio"</strong>.</>
                      ) : (
                        <>En Android/Chrome: menú (⋮) → <strong>"Instalar app"</strong> o "Agregar a pantalla de inicio". En computadora: ícono de instalar en la barra de direcciones.</>
                      )}
                      {" "}Se abre como app aparte, sin la barra del navegador.
                    </div>
                    {!esIOS && promptInstalacion && (
                      <button onClick={instalarApp} style={{ ...btnSecundario, marginTop: 10 }}>Instalar ahora</button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div style={card}>
              <div style={label}>Monedas</div>
              <div style={{ fontSize: 12.5, color: t.textoSec, marginTop: 4, marginBottom: 16 }}>
                Detectamos tu moneda local automáticamente la primera vez que abriste el panel (por tu ubicación aproximada). Ajusta o intercambia si no es correcta.
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 140 }}>
                  <div style={{ fontSize: 12, color: t.textoMuted, marginBottom: 4 }}>Extranjera</div>
                  <select value={monedaExtranjera} onChange={(e) => setMonedaExtranjera(e.target.value)} style={inputBase}>
                    {MONEDAS.map((mo) => <option key={mo.code} value={mo.code}>{mo.code} — {mo.nombre}</option>)}
                  </select>
                </div>
                <button
                  onClick={() => { setMonedaLocal(monedaExtranjera); setMonedaExtranjera(monedaLocal); }}
                  aria-label="Intercambiar moneda local y extranjera"
                  title="Intercambiar"
                  style={{ display: "flex", alignItems: "center", justifyContent: "center", background: t.superficieSutil, border: `1px solid ${t.bordeFuerte}`, borderRadius: 8, color: t.textoSec, cursor: "pointer", width: 36, height: 36, marginTop: 18 }}
                >
                  <Icon nombre="intercambiar" />
                </button>
                <div style={{ flex: 1, minWidth: 140 }}>
                  <div style={{ fontSize: 12, color: t.textoMuted, marginBottom: 4 }}>Local</div>
                  <select value={monedaLocal} onChange={(e) => setMonedaLocal(e.target.value)} style={inputBase}>
                    {MONEDAS.map((mo) => <option key={mo.code} value={mo.code}>{mo.code} — {mo.nombre}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div style={card}>
              <div style={label}>Tipo de cambio</div>
              <div style={{ fontSize: 12.5, color: t.textoSec, marginTop: 4, marginBottom: 14 }}>
                {monedaLocal === "BOB" || monedaExtranjera === "BOB" ? "Actualízalo cuando cambie el paralelo." : "Actualízalo cuando cambie el tipo de cambio."}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13, color: t.textoSec }}>1 {monedaExtranjera} =</span>
                <input
                  type="number" inputMode="decimal" step="0.0001" min="0" placeholder="0.00"
                  value={tasaStr}
                  onChange={(e) => setTasaStr(e.target.value)}
                  style={{ ...inputBase, width: 130, fontSize: 18, fontWeight: 700, ...tabular }}
                />
                <span style={{ fontSize: 13, color: t.textoSec }}>{monedaLocal}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
                <button onClick={traerTasaOficial} disabled={cargandoTasa} style={{ ...btnSecundario, display: "flex", alignItems: "center", gap: 6 }}>
                  <Icon nombre="refrescar" size={14} />
                  {cargandoTasa ? "Consultando…" : "Traer tasa oficial"}
                </button>
                {tasaActualizada && !errorTasa && <span style={{ fontSize: 11.5, color: t.textoMuted }}>Actualizada {tasaActualizada}</span>}
              </div>
              {errorTasa && <div style={{ marginTop: 8, fontSize: 12.5, color: t.mal }}>{errorTasa}</div>}
              {monedaLocal === "BOB" && (
                <div style={{ marginTop: 10, fontSize: 12, color: t.textoMuted }}>La tasa oficial no refleja el paralelo boliviano — ajústala a mano si la usas.</div>
              )}
            </div>

            <div style={{ ...card, background: t.avisoSuave, border: `1px solid rgba(237,161,0,0.3)` }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <span style={{ width: 34, height: 34, borderRadius: 9, background: "rgba(237,161,0,0.18)", color: t.avisoTexto, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon nombre="alerta" size={17} />
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>Dónde se guardan tus datos</div>
                  <div style={{ fontSize: 13, color: t.textoSec, lineHeight: 1.6 }}>
                    Todo se guarda únicamente en <strong style={{ color: t.texto }}>este navegador, en este dispositivo</strong> — no hay cuenta ni nube. Eso significa que:
                    <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                      <li>No verás tus gastos si abres el panel desde otro navegador, celular o computadora.</li>
                      <li>Si borras el historial/datos de navegación o usas modo incógnito, los perderás.</li>
                      <li>No hay copia de seguridad automática en ningún servidor.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div style={card}>
              <div style={label}>Copia de seguridad</div>
              <div style={{ fontSize: 12.5, color: t.textoSec, marginTop: 4, marginBottom: 14 }}>
                Descarga un archivo con todos tus gastos y configuración, para respaldarlo o pasarlo a otro dispositivo. Impórtalo aquí mismo cuando lo necesites.
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button onClick={exportarDatos} style={{ ...btnSecundario, display: "flex", alignItems: "center", gap: 6 }}>
                  <Icon nombre="descargar" size={14} />Exportar datos
                </button>
                <button onClick={() => fileInputRef.current?.click()} style={{ ...btnSecundario, display: "flex", alignItems: "center", gap: 6 }}>
                  <Icon nombre="subir" size={14} />Importar datos
                </button>
                <input ref={fileInputRef} type="file" accept="application/json" onChange={importarDatos} style={{ display: "none" }} />
              </div>
              {importOk && <div style={{ marginTop: 10, fontSize: 12.5, color: t.bien }}>Datos importados correctamente.</div>}
              {errorImportar && <div style={{ marginTop: 10, fontSize: 12.5, color: t.mal }}>{errorImportar}</div>}
            </div>

            <div style={{ ...card, borderColor: "rgba(208,59,59,0.3)" }}>
              <div style={{ ...label, color: t.mal }}>Zona de riesgo</div>
              <div style={{ fontSize: 12.5, color: t.textoSec, marginTop: 4, marginBottom: 14 }}>
                Borra todos los gastos, categorías y configuración guardados en este navegador. No se puede deshacer.
              </div>
              <button onClick={restablecerDatos} style={btnPeligro}>Restablecer todos los datos</button>
            </div>
          </div>
        )}

        <div style={{ textAlign: "center", fontSize: 11.5, color: t.textoMuted, marginTop: 24 }}>
          Tus datos se guardan solo en este navegador y dispositivo — no se sincronizan entre dispositivos ni tienen respaldo en la nube.
          <br />
          <a href="https://www.linkedin.com/in/jeffcristhlb/" target="_blank" rel="noopener noreferrer" style={{ color: t.textoMuted, marginTop: 4, display: "inline-block" }}>
            Contacto · LinkedIn
          </a>
        </div>
      </div>

      {vista !== "gastos" && (
        <button
          onClick={irAFormulario}
          aria-label="Agregar gasto"
          title="Agregar gasto"
          className="fab-agregar"
          style={{
            width: 56, height: 56, borderRadius: 28, border: "none", cursor: "pointer",
            background: t.acento, color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 14px rgba(42,120,214,0.4)",
          }}
        >
          <Icon nombre="mas" size={26} />
        </button>
      )}

      {gastoEliminado && (
        <div
          className="toast-deshacer"
          style={{
            background: t.texto, color: t.pagina, borderRadius: 10, padding: "12px 16px",
            display: "flex", alignItems: "center", gap: 16, boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
            fontSize: 13.5, fontFamily: t.sans,
          }}
        >
          <span>Gasto eliminado</span>
          <button onClick={deshacerEliminar} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 700, fontSize: 13.5, textDecoration: "underline", padding: 0, fontFamily: t.sans }}>
            Deshacer
          </button>
        </div>
      )}
    </div>
  );
}
