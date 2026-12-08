import { useState } from "react";
import { EXCHANGE_RATE_API_URL } from "../constants";
import { userLocale } from "../utils/currency";

/** Fetches the official rate (1 foreign = X local) and writes it through setRateStr. */
export function useExchangeRate(foreignCurrency, localCurrency, setRateStr) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState("");

  const fetchOfficialRate = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${EXCHANGE_RATE_API_URL}${foreignCurrency}`);
      const data = await res.json();
      const value = data?.rates?.[localCurrency];
      if (data.result !== "success" || !value) throw new Error("Currency not available");
      setRateStr(String(Math.round(value * 10000) / 10000));
      setUpdatedAt(new Date().toLocaleString(userLocale, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }));
    } catch {
      setError("No se pudo obtener la tasa oficial. Revisa tu conexión.");
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, updatedAt, fetchOfficialRate };
}
