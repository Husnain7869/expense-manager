"""
Pydantic schemas for Expense and Income CRUD operations.
"""
from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, field_validator

from app.models.transaction import ExpenseCategory, IncomeSource


# ── Expense Schemas ───────────────────────────────────────────────────────────

class ExpenseBase(BaseModel):
    amount: float
    category: ExpenseCategory
    date: date
    description: Optional[str] = None

    @field_validator("amount")
    @classmethod
    def amount_must_be_positive(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("Amount must be greater than zero")
        return round(v, 2)


class ExpenseCreate(ExpenseBase):
    pass


class ExpenseUpdate(BaseModel):
    amount: Optional[float] = None
    category: Optional[ExpenseCategory] = None
    date: Optional[date] = None
    description: Optional[str] = None

    @field_validator("amount")
    @classmethod
    def amount_must_be_positive(cls, v: Optional[float]) -> Optional[float]:
        if v is not None and v <= 0:
            raise ValueError("Amount must be greater than zero")
        return round(v, 2) if v else v


class ExpenseResponse(ExpenseBase):
    id: int
    user_id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Income Schemas ────────────────────────────────────────────────────────────

class IncomeBase(BaseModel):
    amount: float
    source: IncomeSource
    date: date
    description: Optional[str] = None

    @field_validator("amount")
    @classmethod
    def amount_must_be_positive(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("Amount must be greater than zero")
        return round(v, 2)


class IncomeCreate(IncomeBase):
    pass


class IncomeUpdate(BaseModel):
    amount: Optional[float] = None
    source: Optional[IncomeSource] = None
    date: Optional[date] = None
    description: Optional[str] = None

    @field_validator("amount")
    @classmethod
    def amount_must_be_positive(cls, v: Optional[float]) -> Optional[float]:
        if v is not None and v <= 0:
            raise ValueError("Amount must be greater than zero")
        return round(v, 2) if v else v


class IncomeResponse(IncomeBase):
    id: int
    user_id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Pagination ────────────────────────────────────────────────────────────────

class PaginatedExpenses(BaseModel):
    items: List[ExpenseResponse]
    total: int
    page: int
    per_page: int
    pages: int


class PaginatedIncomes(BaseModel):
    items: List[IncomeResponse]
    total: int
    page: int
    per_page: int
    pages: int


# ── Dashboard / Report Schemas ────────────────────────────────────────────────

class DashboardSummary(BaseModel):
    total_income: float
    total_expenses: float
    balance: float
    this_month_income: float
    this_month_expenses: float
    this_month_balance: float


class CategoryBreakdown(BaseModel):
    category: str
    total: float
    percentage: float
    count: int


class MonthlySummary(BaseModel):
    month: int
    year: int
    month_name: str
    total_income: float
    total_expenses: float
    balance: float


class ReportResponse(BaseModel):
    monthly_summaries: List[MonthlySummary]
    category_breakdown: List[CategoryBreakdown]
    year: int
