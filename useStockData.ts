import { useState, useEffect, useCallback, useRef } from "react";
import { fetchStocks } from "../services/api";
import type { StockData } from "../types";

const REFRESH_MS = 60_000;

export function useStockData(symbols: string[]) {
  const [data, setData] = useState<Map<string, StockData>>(new Map());
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const symbolsKey = symbols.join(",");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    if (!symbols.length) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchStocks(symbols);
      if (result.size === 0) {
        setError("Could not fetch stock data. Check your connection.");
      } else {
        setData(result);
        setLastUpdated(new Date());
      }
    } catch {
      setError("Unexpected error fetching data.");
    } finally {
      setLoading(false);
    }
  }, [symbolsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    void refresh();
    timerRef.current = setInterval(() => void refresh(), REFRESH_MS);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [refresh]);

  return { data, loading, lastUpdated, error, refresh };
}
