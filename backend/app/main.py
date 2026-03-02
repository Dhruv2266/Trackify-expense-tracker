import os
import json
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import date
from io import BytesIO
from fastapi.responses import StreamingResponse

import openpyxl
import google.generativeai as genai
from dotenv import load_dotenv

from . import models, schemas, database
from .database import engine, get_db

load_dotenv()

# Create DB Tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Expense & Invoice Tracker API")

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# AI Receipt Scanner Configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# ===============================
# Expense Routes
# ===============================

@app.get("/api/expenses", response_model=List[schemas.ExpenseResponse])
def get_expenses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    expenses = db.query(models.Expense).offset(skip).limit(limit).all()
    return expenses

@app.post("/api/expenses", response_model=schemas.ExpenseResponse)
def create_expense(expense: schemas.ExpenseCreate, db: Session = Depends(get_db)):
    db_expense = models.Expense(**expense.model_dump())
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    return db_expense

@app.delete("/api/expenses/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    db_expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not db_expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(db_expense)
    db.commit()
    return {"message": "Expense deleted successfully"}

# ===============================
# Invoice Routes
# ===============================

@app.get("/api/invoices", response_model=List[schemas.InvoiceResponse])
def get_invoices(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    invoices = db.query(models.Invoice).offset(skip).limit(limit).all()
    return invoices

@app.post("/api/invoices", response_model=schemas.InvoiceResponse)
def create_invoice(invoice: schemas.InvoiceCreate, db: Session = Depends(get_db)):
    db_invoice = models.Invoice(**invoice.model_dump())
    db.add(db_invoice)
    db.commit()
    db.refresh(db_invoice)
    return db_invoice

@app.delete("/api/invoices/{invoice_id}")
def delete_invoice(invoice_id: int, db: Session = Depends(get_db)):
    db_invoice = db.query(models.Invoice).filter(models.Invoice.id == invoice_id).first()
    if not db_invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    db.delete(db_invoice)
    db.commit()
    return {"message": "Invoice deleted successfully"}

# ===============================
# Dashboard Stats Routes
# ===============================

@app.get("/api/stats/dashboard")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_expenses = db.query(func.sum(models.Expense.amount)).scalar() or 0.0
    total_invoices = db.query(func.sum(models.Invoice.amount)).scalar() or 0.0
    
    # Category breakdown for charts
    categories = db.query(
        models.Expense.category, 
        func.sum(models.Expense.amount).label("total")
    ).group_by(models.Expense.category).all()
    
    category_data = [{"name": c[0], "value": float(c[1])} for c in categories]
    
    return {
        "total_expenses": total_expenses,
        "total_invoices": total_invoices,
        "category_data": category_data
    }

# ===============================
# Advanced Features
# ===============================

@app.post("/api/scan-receipt")
async def scan_receipt(file: UploadFile = File(...)):
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API Key is not configured")
    
    try:
        image_data = await file.read()
        
        # Initialize Gemini model (Using currently active model as requested)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = """
        Analyze this receipt an extract the following information. 
        Return ONLY a valid JSON object with these exact keys:
        - "Vendor": (string) the name of the store or vendor
        - "Amount": (float) the total amount paid
        - "Date": (string) the date in YYYY-MM-DD format
        - "Category": (string) classify the expense into one of: Food, Transport, Utilities, Office, Software, Other
        
        Ensure the response is raw JSON without markdown formatting like ```json.
        """
        
        # Prepare the file part for Gemini
        image_part = {
            "mime_type": file.content_type,
            "data": image_data
        }
        
        response = model.generate_content([prompt, image_part])
        response_text = response.text.strip()
        
        # Clean up markdown if the model hallucinates it
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
            
        data = json.loads(response_text)
        return data

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process receipt: {str(e)}")

@app.get("/api/export-expenses")
def export_expenses(db: Session = Depends(get_db)):
    expenses = db.query(models.Expense).all()
    
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Expenses"
    
    # Headers
    headers = ["ID", "Title", "Vendor", "Amount", "Date", "Category"]
    ws.append(headers)
    
    # Data
    for expense in expenses:
        ws.append([
            expense.id,
            expense.title,
            expense.vendor,
            expense.amount,
            expense.date.strftime("%Y-%m-%d"),
            expense.category
        ])
    
    # Save to a virtual file
    stream = BytesIO()
    wb.save(stream)
    stream.seek(0)
    
    # Return as an Excel file download
    headers = {
        'Content-Disposition': 'attachment; filename="expenses.xlsx"'
    }
    return StreamingResponse(
        iter([stream.getvalue()]), 
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers=headers
    )

@app.get("/")
def read_root():
    return {"message": "Expense & Invoice Tracker API is Running. Use /api/ routes."}
