import { useState, useRef, useEffect } from "react";
import { searchStocks } from "../services/api";
import type { SearchResult } from "../types";

interface Props {
  onAdd: (symbol: string) => void;
}

export function SearchBar({ onAdd }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) { setResults([]); return; }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      const r = await searchStocks(query);
      setResults(r);
      setOpen(true);
      setLoading(false);
    }, 300);
  }, [query]);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function select(sym: string) {
    onAdd(sym);
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center gap-2 bg-slate-800 border border-slate-600 rounded-lg px-3 py-1.5 focus-within:border-violet-500 transition-colors">
        <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Add stock (e.g. AAPL)"
          className="bg-transparent text-sm text-white placeholder-slate-500 outline-none w-44"
        />
        {loading && (
          <div className="w-3 h-3 border border-slate-400 border-t-violet-500 rounded-full animate-spin" />
        )}
      </div>
      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 right-0 w-64 bg-slate-800 border border-slate-600 rounded-lg shadow-2xl z-50 overflow-hidden">
          {results.slice(0, 6).map((r) => (
            <button
              key={r.symbol}
              onClick={() => select(r.symbol)}
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-700 text-left transition-colors"
            >
              <span className="font-mono text-sm font-semibold text-white w-16 shrink-0">{r.symbol}</span>
              <span className="text-xs text-slate-400 truncate">{r.shortname}</span>
              {r.exchDisp && (
                <span className="ml-auto text-xs text-slate-500 shrink-0">{r.exchDisp}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
