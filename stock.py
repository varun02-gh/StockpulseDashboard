from pydantic import BaseModel
from typing import Optional


class StockCreate(BaseModel):
    symbol: str
    quantity: float
    purchase_price: float
    user_id: Optional[int] = None


class StockRead(BaseModel):
    id: int
    symbol: str
    quantity: float
    purchase_price: float
    user_id: Optional[int]

    model_config = {"from_attributes": True}


class StockEnriched(StockRead):
    current_price: Optional[float] = None
    total_value: Optional[float] = None
