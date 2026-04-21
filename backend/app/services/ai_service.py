"""
AI Service — OpenAI-powered natural language parsing, smart categorization,
and financial insights for Expense Manager.

Uses:
- Function calling for structured expense/income extraction
- Conversational context for insights and queries
"""

import json
import os
from datetime import date, datetime
from typing import Optional

from dotenv import load_dotenv
from openai import OpenAI

# ✅ LOAD .env file (IMPORTANT)
load_dotenv()

# ── OpenAI client ─────────────────────────────
api_key = os.getenv("OPENAI_API_KEY")

print("DEBUG KEY:", api_key)  # 👈 temporary (remove later)

client = OpenAI(api_key=api_key)
MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")


# ── Tool definition for structured extraction ─────────────────────────────
PARSE_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "record_transaction",
            "description": (
                "Extract a financial transaction from natural language. "
                "Call this when the user is logging a new expense or income."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "type": {
                        "type": "string",
                        "enum": ["expense", "income"],
                        "description": "Whether this is money going out (expense) or coming in (income).",
                    },
                    "amount": {
                        "type": "number",
                        "description": "The numeric amount, always positive.",
                    },
                    "category": {
                        "type": "string",
                        "enum": [
                            # Expense categories (matches ExpenseCategory enum)
                            "Food", "Transport", "Bills", "Shopping",
                            "Health", "Entertainment", "Education",
                            "Travel", "Housing", "Other",
                            # Income sources (matches IncomeSource enum)
                            "Salary", "Freelance", "Business",
                            "Investment", "Rental", "Gift",
                        ],
                        "description": (
                            "Best-fit category. For expenses use: Food, Transport, Bills, "
                            "Shopping, Health, Entertainment, Education, Travel, Housing, Other. "
                            "For income use: Salary, Freelance, Business, Investment, Rental, Gift, Other."
                        ),
                    },
                    "description": {
                        "type": "string",
                        "description": "Short, clean description of the transaction (1-5 words).",
                    },
                    "date": {
                        "type": "string",
                        "description": (
                            "ISO date string (YYYY-MM-DD). Use today if not specified."
                            f" Today is {date.today().isoformat()}."
                        ),
                    },
                },
                "required": ["type", "amount", "category", "description", "date"],
            },
        },
    }
]


# ── System prompts ─────────────────────────────────────────────────────────

PARSE_SYSTEM = """You are FinanceAI, an intelligent financial assistant embedded in an Expense Manager app.

Your primary job is to understand natural language descriptions of transactions and extract structured data.

Guidelines:
- ALWAYS call the `record_transaction` function for any input that describes spending or receiving money.
- Be smart about categories: "biryani", "pizza", "chai" → Food; "petrol", "uber", "rickshaw" → Transport; "Netflix" → Entertainment; "electricity bill" → Bills; "salary", "got paid" → Income/Salary.
- If the user says "received", "got", "earned", "salary", "income" → type = income
- If the user says "spent", "paid", "bought", "cost" → type = expense
- Extract amounts even when written casually: "5 hundred" → 500, "2k" → 2000, "1.5 lac" → 150000
- Keep descriptions concise and clean (e.g. "biryani" not "spent on biryani at a restaurant")
- Always use today's date unless a specific date is mentioned
"""

INSIGHT_SYSTEM = """You are FinanceAI, a smart financial assistant. You have access to the user's complete transaction history and summary data.

Your job is to:
1. Answer questions about spending patterns clearly and concisely
2. Provide actionable, personalized financial insights
3. Detect unusual spending and flag it kindly
4. Give encouraging, non-judgmental advice

Tone: Friendly, concise, data-driven. Use numbers. Be specific.
Format: Plain text only. No markdown headers. Use line breaks for readability.
Length: Keep responses under 200 words unless the user explicitly asks for a detailed report.

When generating insights:
- Compare this month vs last month
- Highlight the top spending category
- Suggest ONE specific, actionable improvement
- Be encouraging, not preachy
"""


# ── Core parsing function ──────────────────────────────────────────────────

def parse_transaction(user_input: str) -> dict:
    """
    Parse a natural language transaction string into structured data.

    Returns a dict with keys: type, amount, category, description, date
    Raises ValueError if no transaction could be extracted.
    """
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": PARSE_SYSTEM},
            {"role": "user", "content": user_input},
        ],
        tools=PARSE_TOOLS,
        tool_choice={"type": "function", "function": {"name": "record_transaction"}},
        temperature=0,  # deterministic for parsing
        max_tokens=300,
    )

    message = response.choices[0].message

    # Extract tool call result
    if not message.tool_calls:
        raise ValueError("Could not extract a transaction from your input. Please try again.")

    args = json.loads(message.tool_calls[0].function.arguments)

    # Validate and normalise
    amount = float(args.get("amount", 0))
    if amount <= 0:
        raise ValueError("Amount must be greater than zero.")

    return {
        "type": args["type"],               # "expense" | "income"
        "amount": round(amount, 2),
        "category": args["category"],
        "description": args.get("description", ""),
        "date": args.get("date", date.today().isoformat()),
    }


# ── Insight / query function ───────────────────────────────────────────────

def generate_insight(
    user_query: str,
    financial_context: dict,
    conversation_history: Optional[list] = None,
) -> str:
    """
    Answer a financial query or generate insights based on the user's data.

    Args:
        user_query: The user's question, e.g. "How much did I spend this week?"
        financial_context: Dict containing summary stats, recent transactions, category breakdown.
        conversation_history: Optional list of prior messages for multi-turn context.

    Returns:
        A plain-text response string.
    """
    # Build a rich context block from the user's financial data
    context_block = _build_context_block(financial_context)

    system_with_context = INSIGHT_SYSTEM + "\n\n" + context_block

    messages = [{"role": "system", "content": system_with_context}]

    # Inject prior conversation if provided (for multi-turn chat)
    if conversation_history:
        # Keep last 6 turns to stay within token limits
        messages.extend(conversation_history[-6:])

    messages.append({"role": "user", "content": user_query})

    response = client.chat.completions.create(
        model=MODEL,
        messages=messages,
        temperature=0.7,
        max_tokens=400,
    )

    return response.choices[0].message.content.strip()


# ── Monthly report summary ─────────────────────────────────────────────────

def generate_monthly_report(financial_context: dict) -> str:
    """Generate a concise monthly financial report."""
    context_block = _build_context_block(financial_context)

    prompt = (
        "Generate a concise monthly financial report based on this data. "
        "Include: total income vs expenses, top 3 spending categories with amounts, "
        "month-over-month change if available, and one key recommendation. "
        "Keep it under 250 words. Use plain text, no markdown."
    )

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": INSIGHT_SYSTEM + "\n\n" + context_block},
            {"role": "user", "content": prompt},
        ],
        temperature=0.5,
        max_tokens=500,
    )

    return response.choices[0].message.content.strip()


# ── Anomaly detection ──────────────────────────────────────────────────────

def detect_anomalies(financial_context: dict) -> str:
    """Detect unusual spending patterns and return a short warning or None."""
    context_block = _build_context_block(financial_context)

    prompt = (
        "Look at this user's spending data and identify any unusual patterns "
        "(sudden spikes, unusually high category, spending > income). "
        "If nothing unusual, respond with exactly: 'NO_ANOMALY'. "
        "Otherwise, give a brief 1-2 sentence alert in friendly language."
    )

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": "You are a financial anomaly detector. Be brief and precise."},
            {"role": "user", "content": context_block + "\n\n" + prompt},
        ],
        temperature=0,
        max_tokens=150,
    )

    result = response.choices[0].message.content.strip()
    return None if result == "NO_ANOMALY" else result


# ── Private helpers ────────────────────────────────────────────────────────

def _build_context_block(ctx: dict) -> str:
    """Convert financial context dict into a readable text block for the prompt."""
    lines = ["=== USER FINANCIAL DATA ==="]

    if summary := ctx.get("summary"):
        lines.append(f"All-time balance: {summary.get('balance', 0):.2f}")
        lines.append(f"Total income: {summary.get('total_income', 0):.2f}")
        lines.append(f"Total expenses: {summary.get('total_expenses', 0):.2f}")
        lines.append(f"This month income: {summary.get('this_month_income', 0):.2f}")
        lines.append(f"This month expenses: {summary.get('this_month_expenses', 0):.2f}")
        lines.append(f"This month balance: {summary.get('this_month_balance', 0):.2f}")

    if breakdown := ctx.get("category_breakdown"):
        lines.append("\nSpending by category (this year):")
        for cat in breakdown[:8]:  # top 8 categories
            lines.append(f"  {cat['category']}: {cat['total']:.2f} ({cat['percentage']:.1f}%)")

    if monthly := ctx.get("monthly_summaries"):
        lines.append("\nMonthly summary (last 3 months):")
        recent = [m for m in monthly if m["total_income"] > 0 or m["total_expenses"] > 0][-3:]
        for m in recent:
            lines.append(
                f"  {m['month_name']}: Income {m['total_income']:.2f}, "
                f"Expenses {m['total_expenses']:.2f}, Balance {m['balance']:.2f}"
            )

    if recent_txns := ctx.get("recent_transactions"):
        lines.append(f"\nMost recent {len(recent_txns)} transactions:")
        for t in recent_txns[:10]:
            lines.append(
                f"  {t['date']} | {t['type'].upper()} | "
                f"{t['category']} | {t['amount']:.2f} | {t['description']}"
            )

    return "\n".join(lines)


# ── Receipt / image parsing ────────────────────────────────────────────────

RECEIPT_SYSTEM = """You are a receipt scanning AI for an expense tracker app.

The user uploads a photo of a receipt, shopping bill, or invoice.

Your job:
1. Extract ALL line items or the total amount.
2. Identify the merchant/store name.
3. Determine the best expense category.
4. Return structured JSON only — no markdown, no explanation.

Category options: Food, Transport, Bills, Shopping, Health, Entertainment, Education, Travel, Housing, Other

Return this exact JSON format:
{
  "merchant": "store or merchant name",
  "date": "YYYY-MM-DD or null if unclear",
  "currency": "USD",
  "transactions": [
    {
      "description": "short description",
      "amount": 12.50,
      "category": "Food",
      "type": "expense"
    }
  ],
  "total": 12.50,
  "confidence": "high|medium|low",
  "notes": "any important details or caveats"
}

Rules:
- If it's a single total bill, return one transaction with the total.
- If there are clear separate items (e.g., grocery receipt), group by category into at most 3 transactions.
- Always extract the TOTAL amount if individual items are unclear.
- Use today's date if the receipt date is not visible: """ + date.today().isoformat() + """
- confidence: high = clear receipt, medium = some items unclear, low = poor image quality
"""


def parse_receipt_image(image_base64: str, media_type: str = "image/jpeg") -> dict:
    """
    Parse a receipt/bill image using GPT-4o vision.
    Returns structured dict with merchant, transactions, total, confidence.
    Raises ValueError on failure.
    """
    response = client.chat.completions.create(
        model="gpt-4o",  # Must use gpt-4o for vision — gpt-4o-mini also works
        messages=[
            {
                "role": "system",
                "content": RECEIPT_SYSTEM,
            },
            {
                "role": "user",
                "content": [
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{media_type};base64,{image_base64}",
                            "detail": "high",
                        },
                    },
                    {
                        "type": "text",
                        "text": "Extract all transactions from this receipt. Return JSON only.",
                    },
                ],
            },
        ],
        max_tokens=800,
        temperature=0,
    )

    raw = response.choices[0].message.content.strip()

    # Strip markdown fences if model wraps in ```json
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
        raw = raw.strip()

    try:
        result = json.loads(raw)
    except json.JSONDecodeError as e:
        raise ValueError(f"Could not parse receipt data: {e}")

    # Validate structure
    if "transactions" not in result or not result["transactions"]:
        raise ValueError("No transactions found in the receipt image.")

    return result
