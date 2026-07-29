export interface StockAnalysis {
  rsi: number;
  ma50: number;
  momentum1m: number;
  volumeTrend: number; // ratio: recent vol / avg vol
  score: number; // 0-100
  recommendation: "Strong Buy" | "Buy" | "Hold" | "Sell" | "Strong Sell";
}
