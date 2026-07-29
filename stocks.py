from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.schemas.stock import StockCreate, StockRead, StockEnriched
from app.services import stock_service

router = APIRouter(prefix="/stocks", tags=["Stocks"])


@router.get("/", response_model=List[StockEnriched])
def get_portfolio(db: Session = Depends(get_db)):
    return stock_service.get_all_enriched(db)


@router.post("/", response_model=StockRead, status_code=201)
def add_stock(data: StockCreate, db: Session = Depends(get_db)):
    return stock_service.create(db, data)


@router.delete("/{stock_id}", response_model=StockRead)
def delete_stock(stock_id: int, db: Session = Depends(get_db)):
    stock = stock_service.delete(db, stock_id)
    if not stock:
        raise HTTPException(status_code=404, detail="Stock not found")
    return stock
