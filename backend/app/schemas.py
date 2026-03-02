from pydantic import BaseModel
from datetime import date
from typing import Optional

# Expense Schemas
class ExpenseBase(BaseModel):
    title: str
    vendor: str
    amount: float
    date: date
    category: str

class ExpenseCreate(ExpenseBase):
    pass

class ExpenseResponse(ExpenseBase):
    id: int

    class Config:
        from_attributes = True

# Invoice Schemas
class InvoiceBase(BaseModel):
    client: str
    amount: float
    date: date
    status: str

class InvoiceCreate(InvoiceBase):
    pass

class InvoiceResponse(InvoiceBase):
    id: int

    class Config:
        from_attributes = True
