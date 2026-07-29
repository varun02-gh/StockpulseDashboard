import { useState } from "react";
import type { StockData } from "../types";
import type { Category } from "../types/categories";
import { CATEGORY_META, ALL_CATEGORIES } from "../types/categories";
import { fmtPrice, fmtPct } from "../utils/format";
import { ScoreBadge } from "./ScoreBadge";
import { CategoryBadge } from "./CategoryBadge";

interface Props {
  data: Map<string, StockData>;
  watchlist: string[];
  selected: string | null;
  onSelect: (sym: string) => void;
  getCategory: (sym: string) => Category;
  overridePicks?: { sym: string; d: StockData }[];
}

type Tab = "overall" | "category";

function PickRow({
  sym, d, rank, selected, onSelect, showCategory, getCategory,
}: {
  sym: string; d: StockData; rank: number; selected: boolean;
  onSelect: (s: string) => void; showCategory: boolean;
  getCategory: (s: string) => Category;
}) {
  const pos = d.quote.changePercent >= 0;
  return (
    <button
      onClick={() => onSelect(sym)}
      className={`w-full flex items-center gap-2 px-3 py-2.5 border-b border-slate-800/60 hover:bg-slate-800/60 transition-colors text-left ${selected ? "bg-slate-800/80 border-l-2 border-l-violet-500" : ""}`}
    >
      <span className="text-slate-600 text-xs w-4 shrink-0 font-mono">{rank}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-mono font-bold text-sm text-white">{sym}</span>
          <span className={`text-xs font-semibold ${pos ? "text-emerald-400" : "text-rose-400"}`}>
            {fmtPct(d.quote.changePercent)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-xs text-slate-400">${fmtPrice(d.quote.price)}</span>
          {showCategory && <CategoryBadge category={getCategory(sym)} compact />}
        </div>
      </div>
      <ScoreBadge analysis={d.analysis} compact />
    </button>
  );
}

export function TopPicks({ data, watchlist, selected, onSelect, getCategory, overridePicks }: Props) {
  const [tab, setTab] = useState<Tab>("overall");

  const ranked = overridePicks
    ? [...overridePicks].sort((a, b) => b.d.analysis.score - a.d.analysis.score)
    : watchlist
        .map((sym) => ({ sym, d: data.get(sym) }))
        .filter((x): x is { sym: string; d: StockData } => x.d != null)
        .sort((a, b) => b.d.analysis.score - a.d.analysis.score);

  // Build per-category top picks
  const byCategory = new Map<Category, { sym: string; d: StockData }[]>();
  for (const item of ranked) {
    const cat = getCategory(item.sym);
    if (!byCategory.has(cat)) byCategory.set(cat, []);
    byCategory.get(cat)!.push(item);
  }
  const sortedCategories = ALL_CATEGORIES.filter((c) => byCategory.has(c));

  return (
    <div className="flex flex-col h-full">
      {/* Header + tabs */}
      <div className="px-3 pt-3 pb-0 border-b border-slate-700/50 shrink-0">
        <span className="text-xs font-bold text-violet-400 tracking-widest uppercase block mb-2 px-1">Top Picks</span>
        <div className="flex gap-1">
          {(["overall", "category"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-t border-b-2 transition-colors ${
                tab === t
                  ? "border-violet-500 text-violet-400"
                  : "border-transparent text-slate-500 hover:text-slate-400"
              }`}
            >
              {t === "overall" ? "Overall" : "By Category"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {ranked.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500 text-sm">Loading…</div>
        ) : tab === "overall" ? (
          ranked.slice(0, 10).map(({ sym, d }, i) => (
            <PickRow
              key={sym} sym={sym} d={d} rank={i + 1}
              selected={selected === sym} onSelect={onSelect}
              showCategory getCategory={getCategory}
            />
          ))
        ) : (
          sortedCategories.map((cat) => {
            const items = byCategory.get(cat)!;
            const meta = CATEGORY_META[cat];
            return (
              <div key={cat}>
                <div className={`flex items-center gap-1.5 px-3 py-1.5 border-b border-slate-800/80 ${meta.color}`}>
                  <span className="text-sm">{meta.emoji}</span>
                  <span className={`text-xs font-bold uppercase tracking-wide ${meta.text}`}>{cat}</span>
                  <span className={`ml-auto text-xs ${meta.text} opacity-60`}>#{items[0]?.d.analysis.score}</span>
                </div>
                {items.slice(0, 3).map(({ sym, d }, i) => (
                  <PickRow
                    key={sym} sym={sym} d={d} rank={i + 1}
                    selected={selected === sym} onSelect={onSelect}
                    showCategory={false} getCategory={getCategory}
                  />
                ))}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
