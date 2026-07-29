import { useState, useEffect } from "react";
import { fetchTopPicks } from "../services/api";
import type { TopPickItem } from "../types";

export function useTopPicks() {
  const [topPicks, setTopPicks] = useState<TopPickItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopPicks().then((picks) => {
      setTopPicks(picks);
      setLoading(false);
    });
  }, []);

  return { topPicks, loading };
}
