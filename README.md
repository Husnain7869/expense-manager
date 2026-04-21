# 💰 ExpenseIQ — Full-Stack Expense Manager

A production-ready personal finance tracker built with **FastAPI**, **React**, **Tailwind CSS**, **SQLAlchemy**, and **MySQL/PostgreSQL**.

---

## 📁 Project Structure

```
expense-manager/
├── backend/                    # FastAPI Python backend
│   ├── app/
│   │   ├── api/
│   │   │   ├── deps.py         # JWT auth dependency
│   │   │   └── routes/
│   │   │       ├── auth.py     # Register, login, /me
│   │   │       ├── expenses.py # Expense CRUD + CSV export
│   │   │       ├── income.py   # Income CRUD + CSV export
│   │   │       └── dashboard.py# Summary + yearly reports
│   │   ├── core/
│   │   │   ├── config.py       # Pydantic settings
│   │   │   └── security.py     # JWT + bcrypt
│   │   ├── db/
│   │   │   └── database.py     # SQLAlchemy engine + session
│   │   ├── models/
│   │   │   ├── user.py         # User ORM model
│   │   │   └── transaction.py  # Expense + Income models
│   │   ├── schemas/
│   │   │   ├── user.py         # Pydantic user schemas
│   │   │   └── transaction.py  # Pydantic expense/income schemas
│   │   └── main.py             # FastAPI app entrypoint
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/                   # React + Vite frontend
    ├── src/
    │   ├── components/
    │   │   ├── ui/             # AppLayout, Sidebar, Modal, StatCard
    │   │   ├── expenses/       # ExpenseForm
    │   │   └── income/         # IncomeForm
    │   ├── contexts/
    │   │   ├── AuthContext.jsx  # JWT auth state
    │   │   └── ThemeContext.jsx # Dark mode toggle
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── ExpensesPage.jsx
    │   │   ├── IncomePage.jsx
    │   │   ├── TransactionsPage.jsx
    │   │   └── ReportsPage.jsx
    │   └── utils/
    │       ├── api.js           # Axios instance with JWT interceptor
    │       └── helpers.js       # Formatters, constants, color maps
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.11+**
- **Node.js 18+**
- **MySQL** (or PostgreSQL)

---

### 1. Database Setup

**MySQL:**
```sql
CREATE DATABASE expense_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**PostgreSQL:**
```sql
CREATE DATABASE expense_manager;
```

---

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your database URL and a strong SECRET_KEY:
#   DATABASE_URL=mysql+pymysql://root:password@localhost:3306/expense_manager
#   SECRET_KEY=your-random-32-char-secret-key
#   ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Start the backend (tables auto-created on first run)
uvicorn app.main:app --reload --port 8000
```

**API Docs:** http://localhost:8000/docs

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (proxies /api → localhost:8000)
npm run dev
```

**App:** http://localhost:5173

---

### 4. Build for Production

```bash
# Frontend
cd frontend && npm run build    # Output: frontend/dist/

# Backend (with gunicorn)
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

---

## 🔐 Authentication Flow

1. `POST /api/auth/register` — Create account, receive JWT
2. `POST /api/auth/login` — Login, receive JWT
3. All protected routes require: `Authorization: Bearer <token>`

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login with email/password |
| GET | `/api/auth/me` | Current user profile |
| GET | `/api/expenses` | List expenses (paginated, filterable) |
| POST | `/api/expenses` | Create expense |
| PATCH | `/api/expenses/{id}` | Update expense |
| DELETE | `/api/expenses/{id}` | Delete expense |
| GET | `/api/expenses/export/csv` | Export expenses as CSV |
| GET | `/api/incomes` | List incomes (paginated, filterable) |
| POST | `/api/incomes` | Create income |
| PATCH | `/api/incomes/{id}` | Update income |
| DELETE | `/api/incomes/{id}` | Delete income |
| GET | `/api/incomes/export/csv` | Export incomes as CSV |
| GET | `/api/dashboard/summary` | Dashboard totals + this month |
| GET | `/api/dashboard/reports/yearly` | Monthly + category breakdown |

**Query params for list endpoints:**
- `page`, `per_page` — Pagination
- `start_date`, `end_date` — Date range filter (YYYY-MM-DD)
- `category` / `source` — Filter by category or source
- `sort_by`, `sort_order` — Sorting (asc/desc)

Full interactive docs: **http://localhost:8000/docs**

---

## ✨ Features

| Feature | Details |
|---------|---------|
| 🔐 Auth | JWT Bearer tokens, bcrypt password hashing |
| 📊 Dashboard | Totals, area chart, pie chart, category breakdown |
| 💸 Expenses | Add/Edit/Delete, 10 categories, CSV export |
| 💰 Income | Add/Edit/Delete, 7 sources, CSV export |
| 📋 Transactions | Combined view, type/date filter, pagination |
| 📈 Reports | Yearly bar/line/pie charts, savings rate |
| 🌙 Dark Mode | System-aware, persisted to localStorage |
| 📱 Responsive | Mobile sidebar, adaptive grid layouts |
| ✅ Validation | Pydantic backend + frontend form validation |

---

## 🛠 Tech Stack

**Backend:** FastAPI · SQLAlchemy 2.0 · Pydantic v2 · python-jose · passlib · Alembic

**Frontend:** React 18 · Vite · Tailwind CSS · Recharts · Axios · React Router v6 · Lucide Icons

**Database:** MySQL (or PostgreSQL) with proper indexing and relationships

---

## 🗄 Database Schema

```
users
  id, email (unique), username (unique), full_name,
  hashed_password, is_active, created_at, updated_at

expenses
  id, amount, category (enum), date, description,
  user_id (FK → users.id), created_at, updated_at

incomes
  id, amount, source (enum), date, description,
  user_id (FK → users.id), created_at, updated_at
```

---

## 🔧 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | — | SQLAlchemy database URL |
| `SECRET_KEY` | — | JWT signing key (min 32 chars) |
| `ALGORITHM` | `HS256` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | Token expiry (24h) |

---

## 📝 Notes

- Tables are **auto-created** on first backend start via `Base.metadata.create_all()`
- For production, use **Alembic** for database migrations
- CORS is pre-configured for `localhost:5173` and `localhost:3000`
- The Vite dev server proxies all `/api` requests to `localhost:8000`
