import { REGION_TO_CURRENCY } from "../constants";

export const userLocale = (typeof navigator !== "undefined" && navigator.language) || "es-BO";

/** Guesses the local currency from the browser language region (e.g. "es-BO" → "BOB"). */
export function detectLocalCurrency() {
  const region = userLocale.split("-")[1]?.toUpperCase();
  return REGION_TO_CURRENCY[region] || "USD";
}

/** Default "foreign" currency to pair with a given local one. */
export const defaultForeignCurrency = (local) => (local === "USD" ? "EUR" : "USD");

const currencyFormatter = (currency) =>
  new Intl.NumberFormat(userLocale, {
    style: "currency",
    currency: currency || "USD",
    currencyDisplay: "narrowSymbol",
  });

/** Formats an amount as currency in the user's locale. */
export function formatMoney(amount, currency) {
  const n = Number(amount) || 0;
  try {
    return currencyFormatter(currency).format(n);
  } catch {
    return `${currency} ${n.toFixed(2)}`;
  }
}

/** Currency symbol (e.g. "$", "Bs", "€"), falling back to the ISO code. */
export function currencySymbol(currency) {
  try {
    const part = currencyFormatter(currency).formatToParts(0).find((x) => x.type === "currency");
    return part ? part.value : currency;
  } catch {
    return currency;
  }
}

/**
 * Converts between the local and foreign currency.
 * `rate` means "1 foreign = rate local", so the foreign currency is the pivot.
 * Returns null when there is no valid rate.
 */
export function convert(amount, from, to, rate, foreignCurrency) {
  if (from === to) return amount;
  if (!rate || rate <= 0) return null;
  return from === foreignCurrency ? amount * rate : amount / rate;
}

/** Parses the user-entered exchange rate; null when empty or invalid. */
export function parseRate(rateStr) {
  const n = parseFloat(rateStr);
  return n > 0 ? n : null;
}
