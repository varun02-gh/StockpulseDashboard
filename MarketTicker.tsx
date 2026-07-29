import type { StockData } from "../types";
import { fmtPrice, fmtPct } from "../utils/format";

const INDEX_META: Record<string, string> = {
  "^GSPC": "S&P 500",
  "^IXIC": "NASDAQ",
  "^DJI": "DOW",
  "^VIX": "VIX",
  "GC=F": "Gold",
  "BTC-USD": "BTC",
};

interface Props {
  data: Map<string, StockData>;
}

export function MarketTicker({ data }: Props) {
  const indices = Object.keys(INDEX_META)
    .map((sym) => ({ sym, name: INDEX_META[sym]!, d: data.get(sym) }))
    .filter((x) => x.d);

  if (!indices.length) return null;

  return (
    <div className="bg-slate-900/60 border-b border-slate-700/50 overflow-hidden">
      <div className="flex gap-0 overflow-x-auto scrollbar-none">
        {indices.map(({ sym, name, d }) => {
          const pct = d!.quote.changePercent;
          const pos = pct >= 0;
          return (
            <div key={sym} className="flex items-center gap-2 px-4 py-2 shrink-0 border-r border-slate-700/30">
              <span className="text-slate-400 text-xs font-medium">{name}</span>
              <span className="text-white text-xs font-mono">${fmtPrice(d!.quote.price)}</span>
              <span className={`text-xs font-semibold ${pos ? "text-emerald-400" : "text-rose-400"}`}>
                {fmtPct(pct)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
