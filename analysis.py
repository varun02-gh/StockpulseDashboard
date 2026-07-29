from typing import TypedDict, Literal

Recommendation = Literal["Strong Buy", "Buy", "Hold", "Sell", "Strong Sell"]


class StockAnalysis(TypedDict):
    rsi: float
    ma50: float
    momentum1m: float
    volumeTrend: float
    score: int
    recommendation: Recommendation
