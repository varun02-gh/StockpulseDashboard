from fastapi import APIRouter, HTTPException, Query
from concurrent.futures import ThreadPoolExecutor, as_completed
import yfinance as yf
import requests

from app.services import analysis_service

router = APIRouter(prefix="/api", tags=["Market"])

_YF_SEARCH_URL = "https://query1.finance.yahoo.com/v1/finance/search"
_YF_SEARCH_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "en-US,en;q=0.9",
    "Origin": "https://finance.yahoo.com",
    "Referer": "https://finance.yahoo.com/",
}


def _to_float(v) -> float | None:
    return float(v) if v is not None else None


def _build_payload(symbol: str, hist, fi) -> dict:
    """Assemble the standardised chart + analysis response from fetched yfinance data."""
    closes = [_to_float(v) for v in hist["Close"]]
    volumes = [int(v) for v in hist["Volume"]]
    analysis = analysis_service.analyze_stock(
        [c for c in closes if c is not None], volumes
    )
    return {
        "chart": {
            "result": [{
                "meta": {
                    "symbol": symbol.upper(),
                    "regularMarketPrice": _to_float(fi.last_price),
                    "previousClose": _to_float(fi.previous_close),
                    "regularMarketVolume": int(fi.three_month_average_volume or 0),
                    "averageDailyVolume3Month": int(fi.three_month_average_volume or 0),
                    "fiftyTwoWeekHigh": _to_float(fi.year_high),
                    "fiftyTwoWeekLow": _to_float(fi.year_low),
                },
                "timestamp": [int(ts.timestamp()) for ts in hist.index],
                "indicators": {"quote": [{
                    "open": [_to_float(v) for v in hist["Open"]],
                    "high": [_to_float(v) for v in hist["High"]],
                    "low": [_to_float(v) for v in hist["Low"]],
                    "close": closes,
                    "volume": volumes,
                }]},
            }],
            "error": None,
        },
        "analysis": analysis,
    }


def _fetch_symbol(symbol: str) -> dict | None:
    """Fetch 3-month daily OHLCV + analysis for one symbol. Returns None when unavailable."""
    ticker = yf.Ticker(symbol.upper())
    hist = ticker.history(period="3mo", interval="1d")
    if hist.empty:
        return None
    return _build_payload(symbol, hist, ticker.fast_info)


def _fetch_top_pick(symbol: str) -> dict | None:
    """Wrap symbol data with its score for top-picks ranking. Silently swallows errors."""
    try:
        payload = _fetch_symbol(symbol)
        if not payload:
            return None
        return {"symbol": symbol, "score": payload["analysis"]["score"], "chart": payload}
    except Exception:
        return None


@router.get("/quote/{symbol}")
def get_quote(symbol: str):
    data = _fetch_symbol(symbol)
    if not data:
        raise HTTPException(status_code=404, detail=f"No data for '{symbol}'")
    return data


@router.get("/quotes")
def get_quotes(symbols: str = Query(...)):
    symbol_list = [s.strip() for s in symbols.split(",") if s.strip()]
    if not symbol_list:
        return {"results": []}

    results_by_symbol: dict[str, dict | None] = {}
    with ThreadPoolExecutor(max_workers=10) as ex:
        futures = {ex.submit(_fetch_symbol, sym): sym for sym in symbol_list}
        for future in as_completed(futures):
            sym = futures[future]
            try:
                results_by_symbol[sym] = future.result()
            except Exception:
                results_by_symbol[sym] = None

    return {"results": [results_by_symbol.get(sym) for sym in symbol_list]}


@router.get("/top-picks")
def get_top_picks():
    results: list[dict] = []
    with ThreadPoolExecutor(max_workers=10) as ex:
        futures = [ex.submit(_fetch_top_pick, sym) for sym in analysis_service.TOP_PICKS_UNIVERSE]
        for future in as_completed(futures):
            result = future.result()
            if result:
                results.append(result)
    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:10]


@router.get("/search")
def search(q: str = Query(...)):
    url = (
        f"{_YF_SEARCH_URL}"
        f"?q={q}&quotesCount=8&newsCount=0&enableFuzzyQuery=false&quotesQueryId=tss_match_phrase_query"
    )
    try:
        res = requests.get(url, headers=_YF_SEARCH_HEADERS, timeout=5)
        res.raise_for_status()
        return res.json()
    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))
