import type { StockData } from "./StockData";

export interface TopPickItem {
  sym: string;
  d: StockData;
  score: number;
}
