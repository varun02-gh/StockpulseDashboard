export type Category =
  | "Tech"
  | "Semiconductor"
  | "Finance"
  | "Healthcare"
  | "Food & Drink"
  | "Consumer"
  | "Auto/EV"
  | "Energy"
  | "Industrial"
  | "Media"
  | "Real Estate"
  | "ETF"
  | "Index"
  | "Crypto"
  | "Commodity"
  | "Other";

export const ALL_CATEGORIES: Category[] = [
  "Tech", "Semiconductor", "Finance", "Healthcare", "Food & Drink", "Consumer",
  "Auto/EV", "Energy", "Industrial", "Media", "Real Estate", "ETF", "Index",
  "Crypto", "Commodity", "Other",
];

export const CATEGORY_META: Record<Category, { emoji: string; color: string; text: string; border: string }> = {
  "Tech":          { emoji: "💻", color: "bg-blue-500/15",    text: "text-blue-400",    border: "border-blue-500/30" },
  "Semiconductor": { emoji: "🔬", color: "bg-cyan-500/15",    text: "text-cyan-400",    border: "border-cyan-500/30" },
  "Finance":       { emoji: "🏦", color: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-500/30" },
  "Healthcare":    { emoji: "⚕️", color: "bg-teal-500/15",    text: "text-teal-400",    border: "border-teal-500/30" },
  "Food & Drink":  { emoji: "🍔", color: "bg-amber-500/15",   text: "text-amber-400",   border: "border-amber-500/30" },
  "Consumer":      { emoji: "🛍️", color: "bg-orange-500/15",  text: "text-orange-400",  border: "border-orange-500/30" },
  "Auto/EV":       { emoji: "🚗", color: "bg-sky-500/15",     text: "text-sky-400",     border: "border-sky-500/30" },
  "Energy":        { emoji: "⚡", color: "bg-yellow-500/15",  text: "text-yellow-400",  border: "border-yellow-500/30" },
  "Industrial":    { emoji: "🔧", color: "bg-stone-500/15",   text: "text-stone-400",   border: "border-stone-500/30" },
  "Media":         { emoji: "📺", color: "bg-pink-500/15",    text: "text-pink-400",    border: "border-pink-500/30" },
  "Real Estate":   { emoji: "🏢", color: "bg-lime-500/15",    text: "text-lime-400",    border: "border-lime-500/30" },
  "ETF":           { emoji: "📊", color: "bg-violet-500/15",  text: "text-violet-400",  border: "border-violet-500/30" },
  "Index":         { emoji: "📈", color: "bg-slate-500/15",   text: "text-slate-400",   border: "border-slate-500/30" },
  "Crypto":        { emoji: "₿",  color: "bg-orange-600/15",  text: "text-orange-300",  border: "border-orange-600/30" },
  "Commodity":     { emoji: "🥇", color: "bg-yellow-600/15",  text: "text-yellow-300",  border: "border-yellow-600/30" },
  "Other":         { emoji: "❓", color: "bg-slate-700/30",   text: "text-slate-400",   border: "border-slate-600/30" },
};

// Broad static map — covers the most common tickers users will add
export const STATIC_CATEGORIES: Record<string, Category> = {
  // ── Tech ──
  AAPL: "Tech", MSFT: "Tech", GOOGL: "Tech", GOOG: "Tech", META: "Tech",
  AMZN: "Tech", NFLX: "Tech", UBER: "Tech", LYFT: "Tech", SHOP: "Tech",
  TWLO: "Tech", CRM: "Tech", ORCL: "Tech", CSCO: "Tech", IBM: "Tech",
  ADBE: "Tech", SNOW: "Tech", PLTR: "Tech", SQ: "Tech", PYPL: "Tech",
  RBLX: "Tech", ABNB: "Tech", DASH: "Tech", SPOT: "Tech", PINS: "Tech",
  SNAP: "Tech", ZM: "Tech", DDOG: "Tech", CRWD: "Tech", OKTA: "Tech",
  NET: "Tech", FSLY: "Tech", GTLB: "Tech", MSCI: "Tech", PANW: "Tech",
  MDB: "Tech", TEAM: "Tech", HUBS: "Tech", ZS: "Tech",

  // ── Semiconductor ──
  NVDA: "Semiconductor", AMD: "Semiconductor", INTC: "Semiconductor",
  QCOM: "Semiconductor", AVGO: "Semiconductor", TSM: "Semiconductor",
  ASML: "Semiconductor", AMAT: "Semiconductor", LRCX: "Semiconductor",
  KLAC: "Semiconductor", MRVL: "Semiconductor", NXPI: "Semiconductor",
  MPWR: "Semiconductor", TXN: "Semiconductor", ON: "Semiconductor",
  SWKS: "Semiconductor", QRVO: "Semiconductor", STX: "Semiconductor",
  WDC: "Semiconductor", MU: "Semiconductor",

  // ── Finance ──
  JPM: "Finance", BAC: "Finance", WFC: "Finance", GS: "Finance",
  MS: "Finance", C: "Finance", AXP: "Finance", "BRK-B": "Finance",
  "BRK-A": "Finance", V: "Finance", MA: "Finance", COF: "Finance",
  DFS: "Finance", USB: "Finance", PNC: "Finance", TFC: "Finance",
  SCHW: "Finance", BLK: "Finance", SPGI: "Finance", MCO: "Finance",
  ICE: "Finance", CME: "Finance", CBOE: "Finance", MET: "Finance",
  PRU: "Finance", AFL: "Finance", ALL: "Finance", PGR: "Finance",

  // ── Healthcare ──
  JNJ: "Healthcare", UNH: "Healthcare", PFE: "Healthcare", MRK: "Healthcare",
  ABBV: "Healthcare", TMO: "Healthcare", ABT: "Healthcare", LLY: "Healthcare",
  BMY: "Healthcare", AMGN: "Healthcare", GILD: "Healthcare", CVS: "Healthcare",
  HUM: "Healthcare", CI: "Healthcare", MRNA: "Healthcare", BIIB: "Healthcare",
  REGN: "Healthcare", VRTX: "Healthcare", ISRG: "Healthcare", MDT: "Healthcare",
  BSX: "Healthcare", EW: "Healthcare", ZBH: "Healthcare", DHR: "Healthcare",
  IQV: "Healthcare", A: "Healthcare",

  // ── Food & Drink ──
  PEP: "Food & Drink",   // PepsiCo (owns Frito-Lay)
  KO: "Food & Drink",    // Coca-Cola
  CELH: "Food & Drink",  // Celsius
  MCD: "Food & Drink",   // McDonald's
  SBUX: "Food & Drink",  // Starbucks
  CMG: "Food & Drink",   // Chipotle
  YUM: "Food & Drink",   // Yum! Brands (KFC, Pizza Hut, Taco Bell)
  DPZ: "Food & Drink",   // Domino's
  QSR: "Food & Drink",   // Restaurant Brands (BK, Popeyes)
  MDLZ: "Food & Drink",  // Mondelez (Oreo, Cadbury)
  CPB: "Food & Drink",   // Campbell Soup
  GIS: "Food & Drink",   // General Mills
  K: "Food & Drink",     // Kellanova (Frito-Lay competitor)
  CAG: "Food & Drink",   // ConAgra
  TSN: "Food & Drink",   // Tyson Foods
  MO: "Food & Drink",    // Altria
  PM: "Food & Drink",    // Philip Morris
  STZ: "Food & Drink",   // Constellation Brands (beer/wine)
  BF: "Food & Drink",    // Brown-Forman (Jack Daniel's)
  TAP: "Food & Drink",   // Molson Coors
  SAM: "Food & Drink",   // Boston Beer (Samuel Adams)
  MNST: "Food & Drink",  // Monster Beverage
  DNUT: "Food & Drink",  // Krispy Kreme
  JACK: "Food & Drink",  // Jack in the Box
  DRI: "Food & Drink",   // Darden (Olive Garden)
  EAT: "Food & Drink",   // Brinker (Chili's)
  TXRH: "Food & Drink",  // Texas Roadhouse
  WING: "Food & Drink",  // Wingstop
  SHAK: "Food & Drink",  // Shake Shack
  BROS: "Food & Drink",  // Dutch Bros Coffee

  // ── Consumer/Retail ──
  WMT: "Consumer", TGT: "Consumer", COST: "Consumer", HD: "Consumer",
  LOW: "Consumer", NKE: "Consumer", LULU: "Consumer", AMZN_R: "Consumer",
  EBAY: "Consumer", ETSY: "Consumer", W: "Consumer", RH: "Consumer",
  TJX: "Consumer", ROST: "Consumer", BBY: "Consumer", DG: "Consumer",
  DLTR: "Consumer", GPS: "Consumer", ANF: "Consumer", AEO: "Consumer",
  URBN: "Consumer",

  // ── Auto / EV ──
  TSLA: "Auto/EV", F: "Auto/EV", GM: "Auto/EV", RIVN: "Auto/EV",
  LCID: "Auto/EV", NIO: "Auto/EV", XPEV: "Auto/EV", LI: "Auto/EV",
  STLA: "Auto/EV", TM: "Auto/EV", HMC: "Auto/EV", VOW3: "Auto/EV",
  BWM: "Auto/EV", RACE: "Auto/EV",

  // ── Energy ──
  XOM: "Energy", CVX: "Energy", COP: "Energy", SLB: "Energy",
  OXY: "Energy", HAL: "Energy", MPC: "Energy", PSX: "Energy",
  VLO: "Energy", EOG: "Energy", PXD: "Energy", DVN: "Energy",
  FANG: "Energy", BKR: "Energy", HES: "Energy", MRO: "Energy",
  ENPH: "Energy", FSLR: "Energy", NEE: "Energy", AEP: "Energy",
  SO: "Energy", DUK: "Energy",

  // ── Industrial ──
  BA: "Industrial", CAT: "Industrial", DE: "Industrial", GE: "Industrial",
  HON: "Industrial", RTX: "Industrial", LMT: "Industrial", NOC: "Industrial",
  UPS: "Industrial", FDX: "Industrial", MMM: "Industrial", EMR: "Industrial",
  ETN: "Industrial", PH: "Industrial", GD: "Industrial", LHX: "Industrial",
  HII: "Industrial", DAL: "Industrial", UAL: "Industrial", AAL: "Industrial",
  LUV: "Industrial", ALK: "Industrial", CSX: "Industrial", UNP: "Industrial",
  NSC: "Industrial",

  // ── Media / Telecom ──
  DIS: "Media", CMCSA: "Media", T: "Media", VZ: "Media", TMUS: "Media",
  PARA: "Media", WBD: "Media", FOXA: "Media", NYT: "Media", NWSA: "Media",
  SIRI: "Media", IACI: "Media", CHTR: "Media", LBRDA: "Media",

  // ── Real Estate ──
  AMT: "Real Estate", PLD: "Real Estate", EQIX: "Real Estate",
  CCI: "Real Estate", SPG: "Real Estate", AVB: "Real Estate",
  EQR: "Real Estate", PSA: "Real Estate", DLR: "Real Estate",
  O: "Real Estate", WPC: "Real Estate", VNO: "Real Estate",

  // ── ETFs ──
  SPY: "ETF", QQQ: "ETF", IWM: "ETF", DIA: "ETF", VTI: "ETF",
  VOO: "ETF", GLD: "ETF", SLV: "ETF", TLT: "ETF", HYG: "ETF",
  XLF: "ETF", XLK: "ETF", XLE: "ETF", XLV: "ETF", XLI: "ETF",
  ARKK: "ETF", ARKW: "ETF", SQQQ: "ETF", TQQQ: "ETF",
  SOXS: "ETF", SOXL: "ETF", UVXY: "ETF",

  // ── Indices ──
  "^GSPC": "Index", "^IXIC": "Index", "^DJI": "Index", "^VIX": "Index",
  "^RUT": "Index", "^TNX": "Index", "^FTSE": "Index", "^N225": "Index",

  // ── Crypto ──
  "BTC-USD": "Crypto", "ETH-USD": "Crypto", "BNB-USD": "Crypto",
  "SOL-USD": "Crypto", "XRP-USD": "Crypto", "ADA-USD": "Crypto",
  "DOGE-USD": "Crypto", "AVAX-USD": "Crypto",

  // ── Commodities ──
  "GC=F": "Commodity", "SI=F": "Commodity", "CL=F": "Commodity",
  "NG=F": "Commodity", "HG=F": "Commodity",
};

// Map Yahoo Finance sector names → our Category
export const YF_SECTOR_TO_CATEGORY: Record<string, Category> = {
  "Technology": "Tech",
  "Communication Services": "Media",
  "Financial Services": "Finance",
  "Healthcare": "Healthcare",
  "Consumer Cyclical": "Consumer",
  "Consumer Defensive": "Food & Drink",
  "Energy": "Energy",
  "Basic Materials": "Industrial",
  "Real Estate": "Real Estate",
  "Utilities": "Energy",
  "Industrials": "Industrial",
};
