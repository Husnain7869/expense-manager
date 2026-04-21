"""
Dashboard summary and reports endpoints.
"""
from datetime import date, datetime
from typing import Optional
from calendar import month_name

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, extract

from app.db.database import get_db
from app.models.user import User
from app.models.transaction import Expense, Income
from app.schemas.transaction import (
    DashboardSummary, CategoryBreakdown, MonthlySummary, ReportResponse
)
from app.api.deps import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard & Reports"])


@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Returns overall totals and current month totals for the dashboard.
    """
    now = datetime.now()
    month_start = date(now.year, now.month, 1)

    # All-time totals
    total_income = db.query(func.coalesce(func.sum(Income.amount), 0)).filter(
        Income.user_id == current_user.id
    ).scalar()

    total_expenses = db.query(func.coalesce(func.sum(Expense.amount), 0)).filter(
        Expense.user_id == current_user.id
    ).scalar()

    # This month
    month_income = db.query(func.coalesce(func.sum(Income.amount), 0)).filter(
        Income.user_id == current_user.id,
        Income.date >= month_start,
    ).scalar()

    month_expenses = db.query(func.coalesce(func.sum(Expense.amount), 0)).filter(
        Expense.user_id == current_user.id,
        Expense.date >= month_start,
    ).scalar()

    return DashboardSummary(
        total_income=float(total_income),
        total_expenses=float(total_expenses),
        balance=float(total_income) - float(total_expenses),
        this_month_income=float(month_income),
        this_month_expenses=float(month_expenses),
        this_month_balance=float(month_income) - float(month_expenses),
    )


@router.get("/reports/yearly", response_model=ReportResponse)
def get_yearly_report(
    year: Optional[int] = Query(None, description="Year (defaults to current year)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Returns monthly summaries and category breakdown for a given year.
    """
    if year is None:
        year = datetime.now().year

    # Monthly income breakdown
    monthly_income = db.query(
        extract("month", Income.date).label("month"),
        func.sum(Income.amount).label("total"),
    ).filter(
        Income.user_id == current_user.id,
        extract("year", Income.date) == year,
    ).group_by("month").all()

    # Monthly expense breakdown
    monthly_expenses = db.query(
        extract("month", Expense.date).label("month"),
        func.sum(Expense.amount).label("total"),
    ).filter(
        Expense.user_id == current_user.id,
        extract("year", Expense.date) == year,
    ).group_by("month").all()

    # Build month-indexed dicts
    income_map = {int(r.month): float(r.total) for r in monthly_income}
    expense_map = {int(r.month): float(r.total) for r in monthly_expenses}

    monthly_summaries = []
    for m in range(1, 13):
        inc = income_map.get(m, 0.0)
        exp = expense_map.get(m, 0.0)
        monthly_summaries.append(MonthlySummary(
            month=m,
            year=year,
            month_name=month_name[m][:3],
            total_income=inc,
            total_expenses=exp,
            balance=inc - exp,
        ))

    # Category breakdown for expenses
    cat_rows = db.query(
        Expense.category,
        func.sum(Expense.amount).label("total"),
        func.count(Expense.id).label("count"),
    ).filter(
        Expense.user_id == current_user.id,
        extract("year", Expense.date) == year,
    ).group_by(Expense.category).all()

    total_exp = sum(float(r.total) for r in cat_rows) or 1.0
    category_breakdown = [
        CategoryBreakdown(
            category=r.category.value,
            total=float(r.total),
            percentage=round(float(r.total) / total_exp * 100, 1),
            count=r.count,
        )
        for r in sorted(cat_rows, key=lambda x: x.total, reverse=True)
    ]

    return ReportResponse(
        monthly_summaries=monthly_summaries,
        category_breakdown=category_breakdown,
        year=year,
    )
