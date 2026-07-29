import { useState, useCallback } from "react";
import type { StockData } from "../types";
import { fmtPrice, fmtPct, fmtDate, fmtVolume } from "../utils/format";
import { ScoreBadge } from "./ScoreBadge";

interface Props {
  stockData: StockData;
}

interface Point { x: number; y: number; close: number; volume: number; date: number }

function buildPoints(closes: number[], dates: number[], volumes: number[], w: number, h: number): Point[] {
  const min = Math.min(...closes) * 0.997;
  const max = Math.max(...closes) * 1.003;
  const range = max - min || 1;
  return closes.map((c, i) => ({
    x: (i / (closes.length - 1)) * w,
    y: h - ((c - min) / range) * h,
    close: c,
    volume: volumes[i] ?? 0,
    date: dates[i] ?? 0,
  }));
}

function polyline(pts: Point[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}

function area(pts: Point[], h: number): string {
  if (!pts.length) return "";
  const line = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" L ");
  return `M ${line} L ${pts[pts.length - 1]!.x.toFixed(1)},${h} L ${pts[0]!.x.toFixed(1)},${h} Z`;
}

const W = 800;
const H = 140;
const PAD = { top: 6, right: 8, bottom: 24, left: 56 };
const IW = W - PAD.left - PAD.right;
const IH = H - PAD.top - PAD.bottom;

export function StockChart({ stockData }: Props) {
  const { quote, analysis } = stockData;
  const pos = quote.changePercent >= 0;
  const color = pos ? "#34d399" : "#f87171";
  const gradId = `g-${quote.symbol}`;

  const closes = quote.history.map((d) => d.close);
  const dates = quote.history.map((d) => d.date);
  const volumes = quote.history.map((d) => d.volume);
  const pts = buildPoints(closes, dates, volumes, IW, IH);

  const minClose = Math.min(...closes) * 0.997;
  const maxClose = Math.max(...closes) * 1.003;
  const range = maxClose - minClose || 1;

  // MA50 y position
  const ma50y = analysis.ma50
    ? IH - ((analysis.ma50 - minClose) / range) * IH
    : null;

  // Y-axis labels
  const yTicks = 4;
  const yLabels = Array.from({ length: yTicks + 1 }, (_, i) => {
    const v = minClose + (range * i) / yTicks;
    return { y: IH - (i / yTicks) * IH, label: v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toFixed(0)}` };
  });

  // X-axis ticks (show ~5)
  const xStep = Math.floor(pts.length / 4);
  const xLabels = pts.filter((_, i) => i === 0 || i === pts.length - 1 || i % xStep === 0);

  // Tooltip
  const [tooltip, setTooltip] = useState<Point | null>(null);
  const handleMouseMove = useCallback((e: React.MouseEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const frac = relX / rect.width;
    const idx = Math.round(frac * (pts.length - 1));
    const pt = pts[Math.max(0, Math.min(pts.length - 1, idx))];
    setTooltip(pt ?? null);
  }, [pts]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-700/50">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-bold text-2xl text-white">{quote.symbol}</span>
              <span className={`text-sm font-semibold ${pos ? "text-emerald-400" : "text-rose-400"}`}>
                {pos ? "▲" : "▼"} ${Math.abs(quote.change).toFixed(2)} ({fmtPct(quote.changePercent)})
              </span>
            </div>
            <div className="text-slate-400 text-xs truncate max-w-xs">{quote.name}</div>
          </div>
          <div className="text-right">
            <div className="font-mono font-bold text-2xl text-white">${fmtPrice(quote.price)}</div>
            <ScoreBadge analysis={analysis} />
          </div>
        </div>

        {/* Key stats */}
        <div className="grid grid-cols-4 gap-2 mt-3">
          {[
            { label: "RSI (14)", value: analysis.rsi.toFixed(1), cls: analysis.rsi < 30 ? "text-emerald-400" : analysis.rsi > 70 ? "text-rose-400" : "text-slate-300" },
            { label: "1M Return", value: fmtPct(analysis.momentum1m), cls: analysis.momentum1m >= 0 ? "text-emerald-400" : "text-rose-400" },
            { label: "52W Range", value: `$${fmtPrice(quote.low52w)} – $${fmtPrice(quote.high52w)}`, cls: "text-slate-300" },
            { label: "Volume", value: fmtVolume(quote.volume), cls: "text-slate-300" },
          ].map(({ label, value, cls }) => (
            <div key={label} className="bg-slate-800/60 rounded-lg px-3 py-2">
              <div className="text-xs text-slate-500 mb-0.5">{label}</div>
              <div className={`text-xs font-semibold font-mono ${cls}`}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* SVG Chart */}
      <div className="flex-1 px-2 py-2 min-h-0 relative select-none">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="w-full h-full"
          onMouseLeave={() => setTooltip(null)}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.3" />
              <stop offset="100%" stopColor={color} stopOpacity="0.01" />
            </linearGradient>
            <clipPath id={`clip-${quote.symbol}`}>
              <rect x={PAD.left} y={PAD.top} width={IW} height={IH} />
            </clipPath>
          </defs>

          <g transform={`translate(${PAD.left},${PAD.top})`}>
            {/* Grid lines */}
            {yLabels.map(({ y, label }) => (
              <g key={label}>
                <line x1={0} y1={y} x2={IW} y2={y} stroke="#1e293b" strokeWidth="1" />
                <text x={-6} y={y + 4} textAnchor="end" fontSize="10" fill="#475569">{label}</text>
              </g>
            ))}

            {/* X axis labels */}
            {xLabels.map((pt, i) => (
              <text key={i} x={pt.x} y={IH + 16} textAnchor="middle" fontSize="9" fill="#475569">
                {fmtDate(pt.date)}
              </text>
            ))}

            {/* MA50 reference line */}
            {ma50y !== null && ma50y > 0 && ma50y < IH && (
              <>
                <line x1={0} y1={ma50y} x2={IW} y2={ma50y} stroke="#8b5cf6" strokeWidth="1" strokeDasharray="4 4" opacity="0.7" />
                <text x={IW - 2} y={ma50y - 3} textAnchor="end" fontSize="8" fill="#8b5cf6">MA50</text>
              </>
            )}

            {/* Area fill */}
            <path d={area(pts, IH)} fill={`url(#${gradId})`} clipPath={`url(#clip-${quote.symbol})`} />

            {/* Price line */}
            <polyline
              points={polyline(pts)}
              fill="none"
              stroke={color}
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              clipPath={`url(#clip-${quote.symbol})`}
            />

            {/* Tooltip crosshair */}
            {tooltip && (
              <>
                <line x1={tooltip.x} y1={0} x2={tooltip.x} y2={IH} stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx={tooltip.x} cy={tooltip.y} r="3" fill={color} stroke="#0a0f1e" strokeWidth="1.5" />
              </>
            )}

            {/* Invisible hit area for mouse events */}
            <rect
              x={0} y={0} width={IW} height={IH}
              fill="transparent"
              onMouseMove={handleMouseMove}
            />
          </g>
        </svg>

        {/* Tooltip bubble */}
        {tooltip && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-slate-800 border border-slate-600 rounded-lg px-3 py-1.5 text-xs shadow-xl pointer-events-none">
            <span className="text-slate-400 mr-2">{fmtDate(tooltip.date)}</span>
            <span className="text-white font-mono font-semibold">${fmtPrice(tooltip.close)}</span>
            <span className="text-slate-500 ml-2">Vol: {fmtVolume(tooltip.volume)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
