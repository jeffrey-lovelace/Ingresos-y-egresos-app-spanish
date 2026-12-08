import { STORAGE_KEY } from "../constants";
import { todayISO, monthOf, daysInMonth } from "./dates";

// ---------------------------------------------------------------------------
// Persisted format (localStorage + JSON backups) uses the ORIGINAL Spanish keys:
//   { gastos, categorias, tasaStr, monedaLocal, monedaExtranjera, monedaVista, presupuesto, modoOscuro }
//   expense:  { id, nombre, monto, moneda, categoria, fecha, recurrente, serieId }
//   category: { id, nombre, color }
//   budget:   { monto, moneda }
// Code works with English names; this module is the only place that maps between them.
// Do NOT change the persisted keys: users' existing data, old backups and cached
// older app versions (service worker) all depend on them.
// ---------------------------------------------------------------------------

const expenseFromStored = ({ nombre, monto, moneda, categoria, fecha, recurrente, serieId, ...rest }) => ({
  ...rest,
  name: nombre,
  amount: monto,
  currency: moneda,
  categoryId: categoria,
  date: fecha,
  recurring: Boolean(recurrente),
  seriesId: serieId ?? null,
});

const expenseToStored = ({ name, amount, currency, categoryId, date, recurring, seriesId, ...rest }) => ({
  ...rest,
  nombre: name,
  monto: amount,
  moneda: currency,
  categoria: categoryId,
  fecha: date,
  recurrente: recurring,
  serieId: seriesId,
});

const categoryFromStored = ({ nombre, ...rest }) => ({ ...rest, name: nombre });
const categoryToStored = ({ name, ...rest }) => ({ ...rest, nombre: name });

/**
 * Converts stored/imported data to the in-app shape, keeping only known, valid fields.
 * Missing fields are simply absent, so callers fall back to current/default values.
 */
export function fromStoredData(d) {
  if (!d || typeof d !== "object") return {};
  const r = {};
  if (Array.isArray(d.gastos)) r.expenses = d.gastos.map(expenseFromStored);
  if (Array.isArray(d.categorias) && d.categorias.length) r.categories = d.categorias.map(categoryFromStored);
  if (d.tasaStr) r.rateStr = String(d.tasaStr);
  if (d.monedaLocal) r.localCurrency = d.monedaLocal;
  if (d.monedaExtranjera) r.foreignCurrency = d.monedaExtranjera;
  if (d.monedaVista) r.displayCurrency = d.monedaVista;
  if (d.presupuesto) r.budget = { amount: d.presupuesto.monto ?? "", currency: d.presupuesto.moneda };
  if (typeof d.modoOscuro === "boolean") r.darkMode = d.modoOscuro;
  return r;
}

/** Converts in-app state to the persisted (Spanish-keyed) format. */
export function toStoredData(s) {
  return {
    gastos: s.expenses.map(expenseToStored),
    categorias: s.categories.map(categoryToStored),
    tasaStr: s.rateStr,
    monedaLocal: s.localCurrency,
    monedaExtranjera: s.foreignCurrency,
    monedaVista: s.displayCurrency,
    presupuesto: { monto: s.budget.amount, moneda: s.budget.currency },
    modoOscuro: s.darkMode,
  };
}

/** Reads persisted data; returns {} on first visit or if storage is unreadable. */
export function loadSavedData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? fromStoredData(JSON.parse(raw)) : {};
  } catch {
    return {};
  }
}

export function saveData(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStoredData(state)));
  } catch (err) {
    console.error("Could not save data", err);
  }
}

export const clearSavedData = () => localStorage.removeItem(STORAGE_KEY);

/** Triggers a JSON download with a full backup of the user's data. */
export function downloadBackup(state) {
  const content = { ...toStoredData(state), exportadoEn: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `panel-gastos-${todayISO()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Reads and validates a backup file; throws if it isn't a Panel de Gastos backup. */
export async function readBackupFile(file) {
  const d = JSON.parse(await file.text());
  if (!Array.isArray(d?.gastos)) throw new Error("Invalid backup format");
  return fromStoredData(d);
}

/** Short random id, optionally prefixed (e.g. "cat_", "serie_"). */
export const generateId = (prefix = "") =>
  prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/**
 * For each recurring series whose latest installment is before `targetMonth`,
 * adds an installment in `targetMonth` (same day, clamped to the month's length).
 * Returns the same array when nothing changes so React can skip the update.
 */
export function addRecurringInstallments(expenses, targetMonth) {
  const latestBySeries = {};
  for (const e of expenses) {
    if (!e.recurring || !e.seriesId) continue;
    const latest = latestBySeries[e.seriesId];
    if (!latest || monthOf(e.date) > monthOf(latest.date)) latestBySeries[e.seriesId] = e;
  }

  const added = [];
  for (const latest of Object.values(latestBySeries)) {
    if (monthOf(latest.date) >= targetMonth) continue;
    const day = Math.min(Number(latest.date.slice(8, 10)) || 1, daysInMonth(targetMonth));
    added.push({ ...latest, id: generateId(), date: `${targetMonth}-${String(day).padStart(2, "0")}` });
  }
  return added.length ? [...expenses, ...added] : expenses;
}
