"""
Expense Manager API — FastAPI Application Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.database import engine, Base
from app.api.routes import auth, expenses, income, dashboard
from app.api.routes import ai as ai_routes

# Import models so SQLAlchemy can register them before create_all
import app.models  # noqa: F401

# ── Create all tables on startup ──────────────────────────────────────────────
Base.metadata.create_all(bind=engine)

# ── FastAPI application ───────────────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="""
## Expense Manager REST API

A full-featured personal finance management API built with FastAPI.

### Features
- **JWT Authentication** — Register, login, secure token-based access
- **Expenses** — Full CRUD with category filtering, date range, CSV export
- **Income** — Full CRUD with source filtering, date range, CSV export
- **Dashboard** — Summary totals and current month snapshot
- **Reports** — Yearly monthly summaries + category breakdown charts

### Authentication
All `/api/expenses`, `/api/incomes`, and `/api/dashboard` routes require a Bearer token.
Obtain one via `POST /api/auth/login` then click **Authorize** and paste: `Bearer <token>`
    """,
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth.router, prefix="/api")
app.include_router(expenses.router, prefix="/api")
app.include_router(income.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(ai_routes.router, prefix="/api")


@app.get("/", tags=["Health"])
def health_check():
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "docs": "/docs",
    }
