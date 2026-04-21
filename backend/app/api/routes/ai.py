"""
AI Routes — Natural language expense parsing, financial insights, and chat.

Endpoints:
  POST /api/ai/parse       — Parse NL input → save transaction + return result
  POST /api/ai/chat        — Conversational financial Q&A with context
  GET  /api/ai/insights    — Auto-generated insight for current user
  GET  /api/ai/report      — Monthly narrative report
"""

import os
from datetime import date, datetime
from typing import Optional, List
from calendar import month_name

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import func, extract, desc

from app.db.database import get_db
from app.models.user import User
from app.models.transaction import Expense, ExpenseCategory, Income, IncomeSource
from app.schemas.transaction import ExpenseResponse, IncomeResponse
from app.api.deps import get_current_user
from app.services.ai_service import (
    parse_transaction,
    generate_insight,
    generate_monthly_report,
    detect_anomalies,
)

router = APIRouter(prefix="/ai", tags=["AI Assistant"])


# ── Request / Response schemas ─────────────────────────────────────────────

class ParseRequest(BaseModel):
    text: str                           # e.g. "spent 500 on biryani"


class ChatMessage(BaseModel):
    role: str                           # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []


class ParseResponse(BaseModel):
    parsed: dict                        # what AI extracted
    saved: dict                         # what was saved to DB
    message: str                        # friendly confirmation


class InsightResponse(BaseModel):
    insight: str
    anomaly: Optional[str] = None


# ── Helper: build financial context from DB ────────────────────────────────

def _get_financial_context(user_id: int, db: Session) -> dict:
    """Fetch summary + breakdowns + recent transactions for the AI context."""
    now = datetime.now()
    month_start = date(now.year, now.month, 1)
    year = now.year

    # All-time totals
    total_income = db.query(func.coalesce(func.sum(Income.amount), 0)).filter(
        Income.user_id == user_id
    ).scalar()
    total_expenses = db.query(func.coalesce(func.sum(Expense.amount), 0)).filter(
        Expense.user_id == user_id
    ).scalar()

    # This month
    month_income = db.query(func.coalesce(func.sum(Income.amount), 0)).filter(
        Income.user_id == user_id, Income.date >= month_start
    ).scalar()
    month_expenses = db.query(func.coalesce(func.sum(Expense.amount), 0)).filter(
        Expense.user_id == user_id, Expense.date >= month_start
    ).scalar()

    summary = {
        "total_income": float(total_income),
        "total_expenses": float(total_expenses),
        "balance": float(total_income) - float(total_expenses),
        "this_month_income": float(month_income),
        "this_month_expenses": float(month_expenses),
        "this_month_balance": float(month_income) - float(month_expenses),
    }

    # Category breakdown (this year)
    cat_rows = db.query(
        Expense.category,
        func.sum(Expense.amount).label("total"),
        func.count(Expense.id).label("count"),
    ).filter(
        Expense.user_id == user_id,
        extract("year", Expense.date) == year,
    ).group_by(Expense.category).order_by(desc("total")).all()

    total_exp = sum(float(r.total) for r in cat_rows) or 1.0
    category_breakdown = [
        {
            "category": r.category.value,
            "total": float(r.total),
            "percentage": round(float(r.total) / total_exp * 100, 1),
            "count": r.count,
        }
        for r in cat_rows
    ]

    # Monthly summaries (this year)
    monthly_inc = {
        int(r.month): float(r.total)
        for r in db.query(
            extract("month", Income.date).label("month"),
            func.sum(Income.amount).label("total"),
        ).filter(Income.user_id == user_id, extract("year", Income.date) == year)
        .group_by("month").all()
    }
    monthly_exp = {
        int(r.month): float(r.total)
        for r in db.query(
            extract("month", Expense.date).label("month"),
            func.sum(Expense.amount).label("total"),
        ).filter(Expense.user_id == user_id, extract("year", Expense.date) == year)
        .group_by("month").all()
    }
    monthly_summaries = [
        {
            "month": m,
            "month_name": month_name[m][:3],
            "year": year,
            "total_income": monthly_inc.get(m, 0.0),
            "total_expenses": monthly_exp.get(m, 0.0),
            "balance": monthly_inc.get(m, 0.0) - monthly_exp.get(m, 0.0),
        }
        for m in range(1, 13)
    ]

    # Recent 15 transactions (expenses + incomes merged)
    recent_expenses = db.query(Expense).filter(Expense.user_id == user_id)\
        .order_by(desc(Expense.date)).limit(8).all()
    recent_income = db.query(Income).filter(Income.user_id == user_id)\
        .order_by(desc(Income.date)).limit(7).all()

    recent_transactions = sorted(
        [
            {
                "date": str(e.date),
                "type": "expense",
                "category": e.category.value,
                "amount": e.amount,
                "description": e.description or "",
            }
            for e in recent_expenses
        ] + [
            {
                "date": str(i.date),
                "type": "income",
                "category": i.source.value,
                "amount": i.amount,
                "description": i.description or "",
            }
            for i in recent_income
        ],
        key=lambda x: x["date"],
        reverse=True,
    )[:15]

    return {
        "summary": summary,
        "category_breakdown": category_breakdown,
        "monthly_summaries": monthly_summaries,
        "recent_transactions": recent_transactions,
    }


# ── Routes ─────────────────────────────────────────────────────────────────

@router.post("/parse", response_model=ParseResponse)
def parse_and_save(
    req: ParseRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Parse a natural language transaction string and save it to the database.

    Example inputs:
      - "spent 500 on biryani"
      - "paid 1000 for electricity bill"
      - "received salary 45000"
      - "got 2000 from friend"
    """
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Input text cannot be empty.")

    # Check that OpenAI key is configured
    if not os.environ.get("OPENAI_API_KEY"):
        raise HTTPException(
            status_code=503,
            detail="OpenAI API key not configured. Add OPENAI_API_KEY to your .env file.",
        )

    try:
        parsed = parse_transaction(req.text)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI parsing failed: {str(e)}")

    # Save to correct table based on type
    try:
        txn_date = date.fromisoformat(parsed["date"])
    except (ValueError, KeyError):
        txn_date = date.today()

    if parsed["type"] == "expense":
        # Map category string → ExpenseCategory enum (fallback to Other)
        try:
            cat = ExpenseCategory(parsed["category"])
        except ValueError:
            cat = ExpenseCategory.OTHER

        db_obj = Expense(
            amount=parsed["amount"],
            category=cat,
            date=txn_date,
            description=parsed["description"],
            user_id=current_user.id,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)

        saved = {
            "id": db_obj.id,
            "type": "expense",
            "amount": db_obj.amount,
            "category": db_obj.category.value,
            "date": str(db_obj.date),
            "description": db_obj.description,
        }
        confirmation = (
            f"✅ Expense saved — {db_obj.category.value} · "
            f"PKR {db_obj.amount:,.0f} · {db_obj.description}"
        )

    else:  # income
        # Map to IncomeSource enum (fallback to Other)
        try:
            src = IncomeSource(parsed["category"])
        except ValueError:
            src = IncomeSource.OTHER

        db_obj = Income(
            amount=parsed["amount"],
            source=src,
            date=txn_date,
            description=parsed["description"],
            user_id=current_user.id,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)

        saved = {
            "id": db_obj.id,
            "type": "income",
            "amount": db_obj.amount,
            "source": db_obj.source.value,
            "date": str(db_obj.date),
            "description": db_obj.description,
        }
        confirmation = (
            f"✅ Income saved — {db_obj.source.value} · "
            f"PKR {db_obj.amount:,.0f} · {db_obj.description}"
        )

    return ParseResponse(parsed=parsed, saved=saved, message=confirmation)


@router.post("/chat")
def chat_with_ai(
    req: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Conversational financial Q&A. Answers questions like:
      - "How much did I spend this week?"
      - "Where is most of my money going?"
      - "Am I overspending on food?"
      - "Give me a spending summary"
    """
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    if not os.environ.get("OPENAI_API_KEY"):
        raise HTTPException(status_code=503, detail="OpenAI API key not configured.")

    ctx = _get_financial_context(current_user.id, db)

    # Convert ChatMessage objects to plain dicts for the AI service
    history = [{"role": m.role, "content": m.content} for m in req.history]

    try:
        reply = generate_insight(req.message, ctx, conversation_history=history)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")

    return {"reply": reply}


@router.get("/insights", response_model=InsightResponse)
def get_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Auto-generate a financial insight card for the dashboard.
    Returns a short insight + optional anomaly alert.
    """
    if not os.environ.get("OPENAI_API_KEY"):
        raise HTTPException(status_code=503, detail="OpenAI API key not configured.")

    ctx = _get_financial_context(current_user.id, db)

    # Check if user has any data at all
    if not ctx["recent_transactions"]:
        return InsightResponse(
            insight="Start adding transactions to get personalised AI insights! "
                    "Try typing 'spent 500 on lunch' in the AI Assistant.",
            anomaly=None,
        )

    try:
        insight = generate_insight(
            "Give me a brief insight about my spending this month. "
            "What's going well and what should I watch out for?",
            ctx,
        )
        anomaly = detect_anomalies(ctx)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")

    return InsightResponse(insight=insight, anomaly=anomaly)


@router.get("/report")
def get_monthly_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Generate a narrative monthly financial report."""
    if not os.environ.get("OPENAI_API_KEY"):
        raise HTTPException(status_code=503, detail="OpenAI API key not configured.")

    ctx = _get_financial_context(current_user.id, db)

    if not ctx["recent_transactions"]:
        return {"report": "No transactions found yet. Add some expenses and income to generate a report."}

    try:
        report = generate_monthly_report(ctx)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")

    return {"report": report, "generated_at": datetime.now().isoformat()}


# ── Receipt image parsing endpoint ────────────────────────────────────────

class ReceiptRequest(BaseModel):
    image_base64: str          # base64-encoded image data (no data URL prefix)
    media_type: str = "image/jpeg"   # image/jpeg, image/png, image/webp


class ReceiptTransaction(BaseModel):
    description: str
    amount: float
    category: str
    type: str


class ReceiptResponse(BaseModel):
    merchant: str
    date: str
    total: float
    confidence: str
    notes: str
    transactions: list
    saved: list    # list of saved DB records


@router.post("/parse-receipt")
def parse_receipt(
    req: ReceiptRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Parse a receipt image using GPT-4o Vision and save all extracted
    transactions to the database automatically.

    Accepts: base64-encoded image (JPEG, PNG, WEBP)
    Returns: extracted data + list of saved transaction records
    """
    if not os.environ.get("OPENAI_API_KEY"):
        raise HTTPException(status_code=503, detail="OpenAI API key not configured.")

    if not req.image_base64:
        raise HTTPException(status_code=400, detail="No image data provided.")

    # Import here to avoid circular issues
    from app.services.ai_service import parse_receipt_image

    try:
        result = parse_receipt_image(req.image_base64, req.media_type)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Receipt parsing failed: {str(e)}")

    # Save each extracted transaction to the DB
    saved_records = []
    txn_date_str = result.get("date") or date.today().isoformat()
    try:
        txn_date = date.fromisoformat(txn_date_str)
    except ValueError:
        txn_date = date.today()

    for txn in result.get("transactions", []):
        amount = float(txn.get("amount", 0))
        if amount <= 0:
            continue

        txn_type = txn.get("type", "expense").lower()
        description = txn.get("description", result.get("merchant", "Receipt"))
        category_str = txn.get("category", "Other")

        if txn_type == "expense":
            try:
                cat = ExpenseCategory(category_str)
            except ValueError:
                cat = ExpenseCategory.OTHER

            db_obj = Expense(
                amount=round(amount, 2),
                category=cat,
                date=txn_date,
                description=description,
                user_id=current_user.id,
            )
            db.add(db_obj)
            db.flush()  # get the ID before commit
            saved_records.append({
                "id": db_obj.id,
                "type": "expense",
                "amount": db_obj.amount,
                "category": db_obj.category.value,
                "description": db_obj.description,
                "date": str(db_obj.date),
            })
        else:
            try:
                src = IncomeSource(category_str)
            except ValueError:
                src = IncomeSource.OTHER

            db_obj = Income(
                amount=round(amount, 2),
                source=src,
                date=txn_date,
                description=description,
                user_id=current_user.id,
            )
            db.add(db_obj)
            db.flush()
            saved_records.append({
                "id": db_obj.id,
                "type": "income",
                "amount": db_obj.amount,
                "source": db_obj.source.value,
                "description": db_obj.description,
                "date": str(db_obj.date),
            })

    db.commit()

    return {
        "merchant":     result.get("merchant", "Unknown"),
        "date":         str(txn_date),
        "total":        result.get("total", 0),
        "confidence":   result.get("confidence", "medium"),
        "notes":        result.get("notes", ""),
        "transactions": result.get("transactions", []),
        "saved":        saved_records,
    }
