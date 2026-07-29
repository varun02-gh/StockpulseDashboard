import type { Category } from "../types/categories";
import { CATEGORY_META } from "../types/categories";

interface Props {
  activeCategories: Category[]; // categories that have at least one stock
  selected: Category | null;
  onSelect: (c: Category | null) => void;
  counts: Map<Category, number>;
}

export function CategoryFilter({ activeCategories, selected, onSelect, counts }: Props) {
  return (
    <div className="flex items-center gap-1.5 px-4 py-2 border-b border-slate-700/50 bg-slate-900/30 overflow-x-auto scrollbar-none shrink-0">
      <span className="text-xs text-slate-500 shrink-0 mr-1">Filter:</span>
      <button
        onClick={() => onSelect(null)}
        className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
          selected === null
            ? "bg-violet-600 text-white border-violet-500"
            : "bg-slate-800/60 text-slate-400 border-slate-700/50 hover:border-slate-600"
        }`}
      >
        All
      </button>
      {activeCategories.map((cat) => {
        const meta = CATEGORY_META[cat];
        const isActive = selected === cat;
        const count = counts.get(cat) ?? 0;
        return (
          <button
            key={cat}
            onClick={() => onSelect(isActive ? null : cat)}
            className={`shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
              isActive
                ? `${meta.color} ${meta.text} ${meta.border}`
                : "bg-slate-800/60 text-slate-400 border-slate-700/50 hover:border-slate-600"
            }`}
          >
            <span>{meta.emoji}</span>
            <span>{cat}</span>
            <span className={`${isActive ? "opacity-70" : "text-slate-600"}`}>({count})</span>
          </button>
        );
      })}
    </div>
  );
}
