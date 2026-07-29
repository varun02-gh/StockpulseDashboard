import { useState, useEffect } from "react";

const LOCAL_KEY = "stock-dashboard-watchlist";
const DEFAULT_WATCHLIST = ["AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "META", "TSLA", "JPM", "SPY", "QQQ"];
const MARKET_INDICES = ["^GSPC", "^IXIC", "^DJI", "^VIX"];

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_KEY);
      return saved ? (JSON.parse(saved) as string[]) : DEFAULT_WATCHLIST;
    } catch {
      return DEFAULT_WATCHLIST;
    }
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(watchlist));
  }, [watchlist]);

  function addSymbol(symbol: string) {
    const upper = symbol.toUpperCase().trim();
    if (!upper || watchlist.includes(upper)) return;
    setWatchlist((prev) => [...prev, upper]);
  }

  function removeSymbol(symbol: string) {
    setWatchlist((prev) => prev.filter((s) => s !== symbol));
  }

  return { watchlist, allSymbols: [...watchlist, ...MARKET_INDICES], addSymbol, removeSymbol };
}
