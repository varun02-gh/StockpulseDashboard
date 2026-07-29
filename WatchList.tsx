import type { StockData } from "../types";
import type { Category } from "../types/categories";
import { fmtPrice, fmtPct, fmtVolume } from "../utils/format";
import { ScoreBadge } from "./ScoreBadge";
import { SparkLine } from "./SparkLine";
import { CategoryBadge, CategoryPicker } from "./CategoryBadge";

interface Props {
  data: Map<string, StockData>;
  watchlist: string[];
  selected: string | null;
  onSelect: (sym: string) => void;
  onRemove: (sym: string) => void;
  getCategory: (sym: string) => Category;
  setCategory: (sym: string, cat: Category) => void;
  filterCategory: Category | null;
}

const COL_HEADER = "text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2";

export function WatchList({
  data, watchlist, selected, onSelect, onRemove,
  getCategory, setCategory, filterCategory,
}: Props) {
  const rows = watchlist
    .map((sym) => ({ sym, d: data.get(sym), cat: getCategory(sym) }))
    .filter(({ cat }) => filterCategory === null || cat === filterCategory);

  const total = watchlist.length;
  const showing = rows.length;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-700/50 shrink-0">
        <span className="text-xs font-bold text-violet-400 tracking-widest uppercase">Watchlist</span>
        <span className="text-xs text-slate-500">
          {filterCategory ? `${showing} of ${total}` : total} stocks
        </span>
        {filterCategory && (
          <CategoryBadge category={filterCategory} />
        )}
      </div>
      <div className="flex-1 overflow-auto min-h-0">
        <table className="w-full text-sm border-collapse min-w-[780px]">
          <thead className="sticky top-0 bg-slate-900/95 z-10">
            <tr>
              <th className={`${COL_HEADER} text-left w-32`}>Symbol</th>
              <th className={`${COL_HEADER} text-left hidden lg:table-cell`}>Category</th>
              <th className={`${COL_HEADER} text-right`}>Price</th>
              <th className={`${COL_HEADER} text-right`}>Change</th>
              <th className={`${COL_HEADER} text-right hidden sm:table-cell`}>Volume</th>
              <th className={`${COL_HEADER} text-right hidden md:table-cell`}>RSI</th>
              <th className={`${COL_HEADER} text-right hidden md:table-cell`}>1M Ret</th>
              <th className={`${COL_HEADER} text-center hidden lg:table-cell`}>Trend</th>
              <th className={`${COL_HEADER} text-center`}>Score</th>
              <th className={`${COL_HEADER} text-right`}></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-slate-500 text-sm">
                  No stocks in this category
                </td>
              </tr>
            )}
            {rows.map(({ sym, d, cat }) => {
              const isSelected = selected === sym;
              if (!d) {
                return (
                  <tr key={sym} className="border-b border-slate-800/60">
                    <td className="px-3 py-3 font-mono font-semibold text-slate-400">{sym}</td>
                    <td className="px-3 py-3 hidden lg:table-cell">
                      <CategoryBadge category={cat} compact />
                    </td>
                    <td colSpan={6} className="px-3 py-3 text-slate-600 text-xs">Loading…</td>
                    <td className="px-3 py-3 text-right">
                      <button onClick={() => onRemove(sym)} className="text-slate-600 hover:text-rose-400 transition-colors text-xs">✕</button>
                    </td>
                  </tr>
                );
              }
              const { quote, analysis } = d;
              const pos = quote.changePercent >= 0;
              return (
                <tr
                  key={sym}
                  onClick={() => onSelect(sym)}
                  className={`border-b border-slate-800/60 cursor-pointer transition-colors hover:bg-slate-800/50 ${isSelected ? "bg-slate-800/80" : ""}`}
                >
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      {isSelected && <div className="w-0.5 h-4 bg-violet-500 rounded-full shrink-0" />}
                      <div>
                        <div className="font-mono font-bold text-white text-sm">{sym}</div>
                        <div className="text-xs text-slate-500 truncate max-w-[100px]">{quote.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 hidden lg:table-cell" onClick={(e) => e.stopPropagation()}>
                    <CategoryPicker current={cat} onChange={(c) => setCategory(sym, c)} />
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-white text-sm">${fmtPrice(quote.price)}</td>
                  <td className="px-3 py-2.5 text-right">
                    <div className={`font-semibold text-sm ${pos ? "text-emerald-400" : "text-rose-400"}`}>
                      {fmtPct(quote.changePercent)}
                    </div>
                    <div className={`text-xs ${pos ? "text-emerald-500/70" : "text-rose-500/70"}`}>
                      {pos ? "+" : ""}{quote.change.toFixed(2)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-400 text-xs hidden sm:table-cell font-mono">
                    {fmtVolume(quote.volume)}
                  </td>
                  <td className="px-3 py-2.5 text-right hidden md:table-cell">
                    <span className={`text-xs font-mono font-semibold ${analysis.rsi < 30 ? "text-emerald-400" : analysis.rsi > 70 ? "text-rose-400" : "text-slate-300"}`}>
                      {analysis.rsi.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right hidden md:table-cell">
                    <span className={`text-xs font-mono font-semibold ${analysis.momentum1m >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                      {fmtPct(analysis.momentum1m)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-center hidden lg:table-cell">
                    <SparkLine history={quote.history} positive={pos} />
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <ScoreBadge analysis={analysis} compact />
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      onClick={(e) => { e.stopPropagation(); onRemove(sym); }}
                      className="text-slate-600 hover:text-rose-400 transition-colors text-xs"
                      aria-label="Remove"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
