import type { HistoricalDay, StockQuote, StockAnalysis, StockData, SearchResult, TopPickItem } from "../types";

const API_BASE = "http://localhost:8000";

const FALLBACK_ANALYSIS: StockAnalysis = {
  rsi: 50, ma50: 0, momentum1m: 0, volumeTrend: 1, score: 0, recommendation: "Hold",
};

interface YFChartResult {
  meta: {
    symbol: string;
    shortName?: string;
    longName?: string;
    regularMarketPrice: number;
    previousClose: number;
    regularMarketVolume: number;
    averageDailyVolume3Month?: number;
    fiftyTwoWeekHigh: number;
    fiftyTwoWeekLow: number;
  };
  timestamp: number[];
  indicators: {
    quote: {
      open: (number | null)[];
      high: (number | null)[];
      low: (number | null)[];
      close: (number | null)[];
      volume: (number | null)[];
    }[];
  };
}

export function parseYFChart(raw: unknown): StockData | null {
  try {
    const payload = raw as { chart: { result: YFChartResult[] }; analysis?: StockAnalysis };
    const result = payload.chart?.result?.[0];
    if (!result) return null;

    const { meta, timestamp, indicators } = result;
    const q = indicators.quote[0];
    if (!q) return null;

    const history: HistoricalDay[] = [];
    for (let i = 0; i < (timestamp?.length ?? 0); i++) {
      const close = q.close[i];
      if (close == null) continue;
      history.push({
        date: (timestamp[i] ?? 0) * 1000,
        open: q.open[i] ?? close,
        high: q.high[i] ?? close,
        low: q.low[i] ?? close,
        close,
        volume: q.volume[i] ?? 0,
      });
    }

    const price = meta.regularMarketPrice ?? history[history.length - 1]?.close ?? 0;
    const prev = meta.previousClose ?? 0;

    const quote: StockQuote = {
      symbol: meta.symbol,
      name: meta.shortName ?? meta.longName ?? meta.symbol,
      price,
      previousClose: prev,
      change: price - prev,
      changePercent: prev ? ((price - prev) / prev) * 100 : 0,
      volume: meta.regularMarketVolume ?? 0,
      avgVolume: meta.averageDailyVolume3Month ?? 0,
      high52w: meta.fiftyTwoWeekHigh ?? 0,
      low52w: meta.fiftyTwoWeekLow ?? 0,
      history,
    };

    return { quote, analysis: payload.analysis ?? FALLBACK_ANALYSIS };
  } catch {
    return null;
  }
}

export async function fetchStock(symbol: string): Promise<StockData | null> {
  try {
    const res = await fetch(`${API_BASE}/api/quote/${encodeURIComponent(symbol)}`);
    if (!res.ok) return null;
    return parseYFChart(await res.json());
  } catch {
    return null;
  }
}

export async function fetchStocks(symbols: string[]): Promise<Map<string, StockData>> {
  const map = new Map<string, StockData>();
  if (!symbols.length) return map;
  try {
    const res = await fetch(`${API_BASE}/api/quotes?symbols=${symbols.map(encodeURIComponent).join(",")}`);
    if (!res.ok) return map;
    const { results } = (await res.json()) as { results: unknown[] };
    for (let i = 0; i < symbols.length; i++) {
      const parsed = parseYFChart(results[i]);
      if (parsed) map.set(symbols[i]!, parsed);
    }
  } catch {
    /* network error — return empty map */
  }
  return map;
}

export async function searchStocks(query: string): Promise<SearchResult[]> {
  if (!query.trim()) return [];
  try {
    const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const data = (await res.json()) as { quotes?: SearchResult[] };
    return (data.quotes ?? []).filter(
      (q) => q.quoteType === "EQUITY" || q.quoteType === "ETF"
    );
  } catch {
    return [];
  }
}

// ── Top Picks ─────────────────────────────────────────────────────────────────

export async function fetchTopPicks(): Promise<TopPickItem[]> {
  try {
    const res = await fetch(`${API_BASE}/api/top-picks`);
    if (!res.ok) return [];
    const items = (await res.json()) as { symbol: string; score: number; chart: unknown }[];
    const picks: TopPickItem[] = [];
    for (const item of items) {
      const d = parseYFChart(item.chart);
      if (d) picks.push({ sym: item.symbol, d, score: item.score });
    }
    return picks;
  } catch {
    return [];
  }
}
