// localStorage keys. Renaming STORAGE_KEY would orphan existing users' data — never change it.
export const STORAGE_KEY = "panel-gastos-v1";
export const INSTALL_DISMISSED_KEY = "panel-gastos-instalar-cerrado";

export const UNDO_DURATION_MS = 6000;
export const IMPORT_NOTICE_MS = 4000;

// Sentinel value in the category <select> that jumps to the categories view
export const NEW_CATEGORY_OPTION = "__nueva__";

// UI labels (Spanish)
export const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

// Validated categorical palette (fixed order, not arbitrarily cycled — see dataviz skill)
// Both arrays map index to index: the dark version is the same hue re-stepped for dark surfaces.
export const PALETTE = ["#eb6834", "#2a78d6", "#008300", "#1baf7a", "#e87ba4", "#eda100", "#4a3aa7", "#e34948"];
export const PALETTE_DARK = ["#d95926", "#3987e5", "#008300", "#199e70", "#d55181", "#c98500", "#9085e9", "#e66767"];

// Currencies available for manual selection (names are UI labels)
export const CURRENCIES = [
  { code: "BOB", name: "Boliviano (Bs)" },
  { code: "USD", name: "Dólar estadounidense (US$)" },
  { code: "EUR", name: "Euro (€)" },
  { code: "ARS", name: "Peso argentino" },
  { code: "BRL", name: "Real brasileño" },
  { code: "CLP", name: "Peso chileno" },
  { code: "COP", name: "Peso colombiano" },
  { code: "MXN", name: "Peso mexicano" },
  { code: "PEN", name: "Sol peruano" },
  { code: "PYG", name: "Guaraní paraguayo" },
  { code: "UYU", name: "Peso uruguayo" },
  { code: "VES", name: "Bolívar venezolano" },
  { code: "GTQ", name: "Quetzal guatemalteco" },
  { code: "HNL", name: "Lempira hondureño" },
  { code: "NIO", name: "Córdoba nicaragüense" },
  { code: "CRC", name: "Colón costarricense" },
  { code: "PAB", name: "Balboa panameño" },
  { code: "DOP", name: "Peso dominicano" },
  { code: "GBP", name: "Libra esterlina" },
  { code: "CAD", name: "Dólar canadiense" },
  { code: "CHF", name: "Franco suizo" },
];

// Maps a region (from the browser language or IP country) to its local currency
export const REGION_TO_CURRENCY = {
  BO: "BOB", AR: "ARS", BR: "BRL", CL: "CLP", CO: "COP", MX: "MXN", PE: "PEN",
  PY: "PYG", UY: "UYU", VE: "VES", EC: "USD", GT: "GTQ", HN: "HNL", NI: "NIO",
  CR: "CRC", PA: "PAB", DO: "DOP", US: "USD", ES: "EUR", GB: "GBP", CA: "CAD",
  CH: "CHF", DE: "EUR", FR: "EUR", IT: "EUR", PT: "EUR",
};

// Category ids are persisted user data — keep them stable.
export const DEFAULT_CATEGORIES = [
  { id: "comida", name: "Comida", color: PALETTE[0] },
  { id: "transporte", name: "Transporte", color: PALETTE[1] },
  { id: "vivienda", name: "Vivienda", color: PALETTE[2] },
  { id: "gimnasio", name: "Gimnasio", color: PALETTE[3] },
  { id: "ropa", name: "Ropa y calzado", color: PALETTE[4] },
  { id: "entretenimiento", name: "Entretenimiento", color: PALETTE[5] },
  { id: "otros", name: "Otros", color: PALETTE[6] },
];

export const VIEWS = {
  SUMMARY: "summary",
  EXPENSES: "expenses",
  SUGGESTIONS: "suggestions",
  CATEGORIES: "categories",
  SETTINGS: "settings",
};

export const NAV_ITEMS = [
  { id: VIEWS.SUMMARY, label: "Resumen", icon: "summary" },
  { id: VIEWS.EXPENSES, label: "Gastos", icon: "expenses" },
  { id: VIEWS.SUGGESTIONS, label: "Sugerencias", icon: "suggestions" },
  { id: VIEWS.CATEGORIES, label: "Categorías", icon: "categories" },
  { id: VIEWS.SETTINGS, label: "Ajustes", icon: "settings" },
];

export const EXCHANGE_RATE_API_URL = "https://open.er-api.com/v6/latest/";
export const IP_GEOLOCATION_API_URL = "https://ipwho.is/";
export const CONTACT_URL = "https://www.linkedin.com/in/jeffcristhlb/";
