from concurrent.futures import ThreadPoolExecutor, as_completed
from sqlalchemy.orm import Session
from app.models.stock import Stock
from app.schemas.stock import StockCreate
import yfinance as yf


def get_all(db: Session):
    return db.query(Stock).all()


def get_by_id(db: Session, stock_id: int):
    return db.query(Stock).filter(Stock.id == stock_id).first()


def create(db: Session, data: StockCreate):
    stock = Stock(**data.model_dump())
    db.add(stock)
    db.commit()
    db.refresh(stock)
    return stock


def delete(db: Session, stock_id: int):
    stock = get_by_id(db, stock_id)
    if not stock:
        return None
    db.delete(stock)
    db.commit()
    return stock


def _fetch_price(symbol: str) -> float | None:
    try:
        return yf.Ticker(symbol.upper()).fast_info.last_price
    except Exception:
        return None


def get_all_enriched(db: Session) -> list[dict]:
    stocks = get_all(db)
    if not stocks:
        return []

    def enrich(stock) -> dict:
        price = _fetch_price(stock.symbol)
        return {
            "id": stock.id,
            "symbol": stock.symbol,
            "quantity": stock.quantity,
            "purchase_price": stock.purchase_price,
            "user_id": stock.user_id,
            "current_price": price,
            "total_value": round(price * stock.quantity, 2) if price else None,
        }

    with ThreadPoolExecutor(max_workers=min(10, len(stocks))) as ex:
        futures = [ex.submit(enrich, stock) for stock in stocks]
        return [f.result() for f in as_completed(futures)]
