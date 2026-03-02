from sqlalchemy import Column, Integer, String, Float, Date
from datetime import date
from .database import Base

class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    vendor = Column(String, index=True)
    amount = Column(Float)
    date = Column(Date, default=date.today)
    category = Column(String, index=True)

class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    client = Column(String, index=True)
    amount = Column(Float)
    date = Column(Date, default=date.today)
    status = Column(String, default="Pending") # Pending, Paid, Overdue
