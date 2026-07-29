import { useState } from "react";
import type { Category } from "../types/categories";
import { STATIC_CATEGORIES } from "../types/categories";

const STORAGE_KEY = "stock-dashboard-categories";

function loadOverrides(): Record<string, Category> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, Category>) : {};
  } catch {
    return {};
  }
}

function persist(overrides: Record<string, Category>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  } catch { /* quota exceeded */ }
}

export function useCategories(_symbols: string[]) {
  const [overrides, setOverrides] = useState<Record<string, Category>>(loadOverrides);

  function getCategory(symbol: string): Category {
    return overrides[symbol] ?? STATIC_CATEGORIES[symbol] ?? "Other";
  }

  function setCategory(symbol: string, cat: Category) {
    setOverrides((prev) => {
      const next = { ...prev, [symbol]: cat };
      persist(next);
      return next;
    });
  }

  return { getCategory, setCategory };
}