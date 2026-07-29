import type { StockQuote } from "./StockQuote";
import type { StockAnalysis } from "./StockAnalysis";

export interface StockData {
  quote: StockQuote;
  analysis: StockAnalysis;
}
