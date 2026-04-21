import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { getErrorMessage, EXPENSE_CATEGORIES } from '../../utils/helpers'
import { format } from 'date-fns'

const EMPTY = { amount: '', category: 'Food', date: format(new Date(), 'yyyy-MM-dd'), description: '' }

export default function ExpenseForm({ expense, onSave, onCancel }) {
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  useEffect(() => { setForm(expense ? { amount: expense.amount, category: expense.category, date: expense.date, description: expense.description || '' } : EMPTY) }, [expense])
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const submit = async (e) => {
    e.preventDefault()
    if (!form.amount || isNaN(form.amount)) return toast.error('Enter a valid amount')
    setLoading(true)
    try {
      expense ? await api.patch(`/expenses/${expense.id}`, form) : await api.post('/expenses', form)
      toast.success(expense ? 'Expense updated' : 'Expense added')
      onSave()
    } catch (err) { toast.error(getErrorMessage(err)) }
    finally { setLoading(false) }
  }
  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div><label className="fi-form-label">Amount</label><input className="fi-input" type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={set('amount')} required /></div>
        <div><label className="fi-form-label">Category</label>
          <select className="fi-input" value={form.category} onChange={set('category')}>
            {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div><label className="fi-form-label">Date</label><input className="fi-input" type="date" value={form.date} onChange={set('date')} required /></div>
      <div><label className="fi-form-label">Description (optional)</label><textarea className="fi-input" style={{ resize: 'none' }} rows={3} placeholder="What was this for?" value={form.description} onChange={set('description')} /></div>
      <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
        <button type="submit" className="fi-btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={loading}>{loading ? 'Saving…' : expense ? 'Update Expense' : 'Add Expense'}</button>
        <button type="button" className="fi-btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
