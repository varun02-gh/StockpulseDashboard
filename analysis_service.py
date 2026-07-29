from app.schemas.analysis import StockAnalysis, Recommendation

# ── Recommendation thresholds ─────────────────────────────────────────────────
SCORE_STRONG_BUY = 75
SCORE_BUY = 60
SCORE_HOLD = 45
SCORE_SELL = 30

# ── RSI zone boundaries ───────────────────────────────────────────────────────
RSI_DEEP_OVERSOLD = 20
RSI_OVERSOLD = 30
RSI_NEUTRAL = 50
RSI_NEUTRAL_HIGH = 60
RSI_OVERBOUGHT = 70

# ── Momentum boundaries (1-month % change) ────────────────────────────────────
MOMENTUM_IDEAL_LOW = 2
MOMENTUM_IDEAL_HIGH = 8
MOMENTUM_STRETCHED = 15
MOMENTUM_DIP = -5
MOMENTUM_FALLING = -15

# ── Trend: price vs MA50 ratio ────────────────────────────────────────────────
TREND_ABOVE_MA = 0.02
TREND_NEAR_MA = -0.02

# ── Volume: recent 5-day vs 20-day average ratio ─────────────────────────────
VOLUME_HIGH_RATIO = 1.2
VOLUME_NORMAL_RATIO = 0.8

# ── Universe of stocks evaluated for top-picks ───────────────────────────────
TOP_PICKS_UNIVERSE: list[str] = [
    "AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "META", "TSLA", "JPM", "SPY", "QQQ",
    "AMD", "AVGO", "V", "MA", "NFLX", "ADBE", "COST", "UNH", "XOM", "GS",
    "LLY", "BAC", "HD", "PYPL", "CRM", "ORCL", "SBUX", "DIS", "INTC", "PLTR",
]

# ── Indicator calculations ────────────────────────────────────────────────────

def _calc_rsi(closes: list[float], period: int = 14) -> float:
    if len(closes) < period + 1:
        return 50.0
    gains = losses = 0.0
    for i in range(len(closes) - period, len(closes)):
        diff = closes[i] - closes[i - 1]
        if diff > 0:
            gains += diff
        else:
            losses += abs(diff)
    if losses == 0:
        return 100.0
    rs = gains / losses
    return 100 - 100 / (1 + rs)


def _calc_ma(closes: list[float], period: int) -> float:
    window = closes[-period:]
    if len(window) < period:
        return closes[-1] if closes else 0.0
    return sum(window) / len(window)


def _calc_momentum_1m(closes: list[float]) -> float:
    lookback = min(21, len(closes) - 1)
    past = closes[-(lookback + 1)]
    current = closes[-1]
    if not past:
        return 0.0
    return ((current - past) / past) * 100


def _calc_volume_trend(volumes: list[int]) -> float:
    if len(volumes) < 20:
        return 1.0
    recent_avg = sum(volumes[-5:]) / 5
    period_avg = sum(volumes[-20:]) / 20
    return (recent_avg / period_avg) if period_avg else 1.0


# ── Scoring functions ─────────────────────────────────────────────────────────

def _rsi_score(rsi: float) -> int:
    if RSI_OVERSOLD <= rsi < RSI_NEUTRAL: return 30
    if RSI_DEEP_OVERSOLD <= rsi < RSI_OVERSOLD: return 22
    if RSI_NEUTRAL <= rsi < RSI_NEUTRAL_HIGH: return 22
    if RSI_NEUTRAL_HIGH <= rsi < RSI_OVERBOUGHT: return 14
    if rsi < RSI_DEEP_OVERSOLD: return 12
    return 5  # overbought


def _momentum_score(pct: float) -> int:
    if MOMENTUM_IDEAL_LOW <= pct < MOMENTUM_IDEAL_HIGH: return 30
    if 0 <= pct < MOMENTUM_IDEAL_LOW: return 24
    if MOMENTUM_IDEAL_HIGH <= pct < MOMENTUM_STRETCHED: return 18
    if MOMENTUM_DIP <= pct < 0: return 14
    if pct >= MOMENTUM_STRETCHED: return 10
    if MOMENTUM_FALLING <= pct < MOMENTUM_DIP: return 8
    return 4  # crash


def _trend_score(price: float, ma50: float) -> int:
    if not ma50:
        return 10
    ratio = (price - ma50) / ma50
    if ratio > TREND_ABOVE_MA: return 25
    if ratio >= TREND_NEAR_MA: return 15
    return 4


def _volume_score(trend: float) -> int:
    if trend >= VOLUME_HIGH_RATIO: return 15
    if trend >= VOLUME_NORMAL_RATIO: return 10
    return 4


def _score_to_recommendation(score: int) -> Recommendation:
    if score >= SCORE_STRONG_BUY: return "Strong Buy"
    if score >= SCORE_BUY: return "Buy"
    if score >= SCORE_HOLD: return "Hold"
    if score >= SCORE_SELL: return "Sell"
    return "Strong Sell"


# ── Public API ────────────────────────────────────────────────────────────────

def analyze_stock(closes: list[float], volumes: list[int]) -> StockAnalysis:
    """Compute technical analysis indicators and a composite buy/sell score."""
    rsi = _calc_rsi(closes)
    ma50 = _calc_ma(closes, 50)
    momentum = _calc_momentum_1m(closes)
    vol_trend = _calc_volume_trend(volumes)
    price = closes[-1] if closes else 0.0

    score = (
        _rsi_score(rsi)
        + _momentum_score(momentum)
        + _trend_score(price, ma50)
        + _volume_score(vol_trend)
    )

    return StockAnalysis(
        rsi=round(rsi * 10) / 10,
        ma50=round(ma50 * 100) / 100,
        momentum1m=round(momentum * 100) / 100,
        volumeTrend=round(vol_trend * 100) / 100,
        score=score,
        recommendation=_score_to_recommendation(score),
    )
