import type { StockAnalysis } from "../types";

const REC_STYLES: Record<StockAnalysis["recommendation"], string> = {
  "Strong Buy": "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
  Buy: "bg-emerald-500/10 text-emerald-500 border-emerald-500/30",
  Hold: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  Sell: "bg-rose-500/10 text-rose-400 border-rose-500/30",
  "Strong Sell": "bg-rose-500/20 text-rose-400 border-rose-500/40",
};

const SCORE_COLOR = (score: number) => {
  if (score >= 75) return "text-emerald-400";
  if (score >= 60) return "text-emerald-500";
  if (score >= 45) return "text-yellow-400";
  if (score >= 30) return "text-rose-400";
  return "text-rose-500";
};

interface Props {
  analysis: StockAnalysis;
  compact?: boolean;
}

export function ScoreBadge({ analysis, compact }: Props) {
  const { score, recommendation } = analysis;
  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-semibold ${REC_STYLES[recommendation]}`}
      >
        {recommendation}
      </span>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <div className="relative w-10 h-10">
        <svg viewBox="0 0 36 36" className="w-10 h-10 -rotate-90">
          <circle cx="18" cy="18" r="15" fill="none" stroke="#1e293b" strokeWidth="3" />
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke={score >= 60 ? "#34d399" : score >= 45 ? "#facc15" : "#f87171"}
            strokeWidth="3"
            strokeDasharray={`${(score / 100) * 94.2} 94.2`}
            strokeLinecap="round"
          />
        </svg>
        <span className={`absolute inset-0 flex items-center justify-center text-xs font-bold ${SCORE_COLOR(score)}`}>
          {score}
        </span>
      </div>
      <span className={`px-2 py-0.5 rounded border text-xs font-semibold ${REC_STYLES[recommendation]}`}>
        {recommendation}
      </span>
    </div>
  );
}
