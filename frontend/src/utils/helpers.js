import { format, parseISO } from 'date-fns'

/** Format a number as currency (PKR/USD) */
export const formatCurrency = (amount) => {
  let currency = 'USD'; // default

  try {
    const prefs = JSON.parse(localStorage.getItem('expenseiq_prefs'));
    if (prefs?.currency) currency = prefs.currency;
  } catch {}

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount ?? 0);
};

/** Format a date string nicely */
export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  try {
    return format(typeof dateStr === 'string' ? parseISO(dateStr) : dateStr, 'MMM d, yyyy')
  } catch {
    return dateStr
  }
}

/** Extract error message from Axios error */
export const getErrorMessage = (err) => {
  const detail = err?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return detail.map((d) => d.msg).join(', ')
  return err?.message || 'Something went wrong'
}

/** Category color map */
export const CATEGORY_COLORS = {
  Food: '#f59e0b',
  Transport: '#3b82f6',
  Bills: '#8b5cf6',
  Shopping: '#ec4899',
  Health: '#10b981',
  Entertainment: '#f97316',
  Education: '#06b6d4',
  Travel: '#84cc16',
  Housing: '#6366f1',
  Other: '#94a3b8',
}

/** Income source color map */
export const SOURCE_COLORS = {
  Salary: '#10b981',
  Freelance: '#3b82f6',
  Business: '#8b5cf6',
  Investment: '#f59e0b',
  Rental: '#ec4899',
  Gift: '#f97316',
  Other: '#94a3b8',
}

export const EXPENSE_CATEGORIES = [
  'Food', 'Transport', 'Bills', 'Shopping', 'Health',
  'Entertainment', 'Education', 'Travel', 'Housing', 'Other',
]

export const INCOME_SOURCES = [
  'Salary', 'Freelance', 'Business', 'Investment', 'Rental', 'Gift', 'Other',
]


