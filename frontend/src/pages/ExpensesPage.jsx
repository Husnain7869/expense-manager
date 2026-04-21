import React, { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../utils/api'
import Modal from '../components/ui/Modal'
import ExpenseForm from '../components/expenses/ExpenseForm'
import { formatCurrency, formatDate, getErrorMessage, CATEGORY_COLORS, EXPENSE_CATEGORIES } from '../utils/helpers'
import { CategoryIcon } from '../utils/categoryIcons'

export default function ExpensesPage() {
  const [data,       setData]       = useState({ items: [], total: 0, pages: 0 })
  const [page,       setPage]       = useState(1)
  const [filters,    setFilters]    = useState({ category: '', start_date: '', end_date: '', sort_by: 'date', sort_order: 'desc' })
  const [loading,    setLoading]    = useState(true)
  const [modalOpen,  setModalOpen]  = useState(false)
  const [editing,    setEditing]    = useState(null)
  const [deleting,   setDeleting]   = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, per_page: 15, ...filters }
      Object.keys(params).forEach(k => !params[k] && delete params[k])
      const { data: res } = await api.get('/expenses', { params })
      setData(res)
    } finally { setLoading(false) }
  }, [page, filters])

  useEffect(() => { load() }, [load])

  const openAdd  = () => { setEditing(null); setModalOpen(true) }
  const openEdit = (e) => { setEditing(e);  setModalOpen(true) }
  const onSave   = () => { setModalOpen(false); load() }
  const setFilter = (k) => (e) => { setFilters(f => ({ ...f, [k]: e.target.value })); setPage(1) }

  const confirmDelete = async () => {
    try {
      await api.delete(`/expenses/${deleting.id}`)
      toast.success('Expense deleted')
      setDeleting(null); load()
    } catch (err) { toast.error(getErrorMessage(err)) }
  }

  const totalThisPage = data.items.reduce((s, e) => s + e.amount, 0)

  return (
    <div className="fi-page fi-page-anim">
      {/* Header */}
      <div className="fi-page-header">
        <div>
          <h1 className="fi-page-title">Expenses</h1>
          <p className="fi-page-sub">{data.total} records total</p>
        </div>
        <button className="fi-btn-primary" onClick={openAdd}><Plus size={14} /> Add Expense</button>
      </div>

      {/* Filters */}
      <div className="fi-card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <select className="fi-input" style={{ width: 148 }} value={filters.category} onChange={setFilter('category')}>
            <option value="">All Categories</option>
            {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <input className="fi-input" style={{ width: 148 }} type="date" value={filters.start_date} onChange={setFilter('start_date')} />
          <input className="fi-input" style={{ width: 148 }} type="date" value={filters.end_date}   onChange={setFilter('end_date')} />
          <select className="fi-input" style={{ width: 132 }} value={filters.sort_by} onChange={setFilter('sort_by')}>
            <option value="date">Sort: Date</option>
            <option value="amount">Sort: Amount</option>
            <option value="category">Sort: Category</option>
          </select>
          <div className="fi-toggle">
            {['desc','asc'].map(v => (
              <button key={v} className={`fi-toggle-opt ${filters.sort_order===v?'fi-toggle-opt--on':''}`}
                onClick={() => { setFilters(f=>({...f,sort_order:v})); setPage(1) }}>
                {v==='desc'?'Newest':'Oldest'}
              </button>
            ))}
          </div>
          {(filters.category || filters.start_date || filters.end_date) && (
            <button className="fi-btn-secondary" style={{ fontSize: 12, padding: '6px 12px' }}
              onClick={() => { setFilters({ category:'', start_date:'', end_date:'', sort_by:'date', sort_order:'desc' }); setPage(1) }}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="fi-card" style={{ overflow: 'hidden' }}>
        <div className="fi-table-head" style={{ gridTemplateColumns: '2fr 2fr 1.2fr 1.2fr 90px' }}>
          <span>Category</span><span>Description</span><span>Date</span>
          <span style={{ textAlign: 'right' }}>Amount</span><span style={{ textAlign: 'right' }}>Actions</span>
        </div>
        {loading
          ? <div className="fi-empty"><div className="fi-spinner" /></div>
          : data.items.length === 0
            ? <div className="fi-empty"><span style={{ fontSize: 32 }}>💸</span><p style={{ fontSize: 13 }}>No expenses found</p></div>
            : data.items.map(exp => (
              <div key={exp.id} className="fi-table-row" style={{ gridTemplateColumns: '2fr 2fr 1.2fr 1.2fr 90px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CategoryIcon category={exp.category} />
                  <span className="fi-cat-pill" style={{ background: (CATEGORY_COLORS[exp.category]||'#94a3b8')+'20', color: CATEGORY_COLORS[exp.category]||'#94a3b8' }}>
                    {exp.category}
                  </span>
                </div>
                <span style={{ fontSize: 13, color: '#5a6a60', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{exp.description || '—'}</span>
                <span style={{ fontSize: 13, color: '#7a9a8e' }}>{formatDate(exp.date)}</span>
                <span style={{
  fontSize: 13,
  fontWeight: 600,
  color: '#b03030',
  textAlign: 'right',
  fontVariantNumeric: 'tabular-nums'
}}>
  -{formatCurrency(exp.amount)}
</span>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                  <button onClick={() => openEdit(exp)} style={{ padding: 5, border: 'none', background: 'none', cursor: 'pointer', color: '#7a9a8e', borderRadius: 6 }} title="Edit"><Pencil size={13} /></button>
                  <button onClick={() => setDeleting(exp)} style={{ padding: 5, border: 'none', background: 'none', cursor: 'pointer', color: '#b03030', borderRadius: 6 }} title="Delete"><Trash2 size={13} /></button>
                </div>
              </div>
            ))
        }
        {/* Summary row */}
        {!loading && data.items.length > 0 && (
          <div style={{ padding: '10px 20px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #f0f0eb', background: '#f8f8f4' }}>
            <span style={{
  fontSize: 13,
  fontWeight: 700,
  color: '#1a2828',
  fontVariantNumeric: 'tabular-nums'
}}>
  Page total: {formatCurrency(totalThisPage)}
</span>
          </div>
        )}
      </div>

      {/* Pagination */}
      {data.pages > 1 && (
        <div className="fi-pager">
          <span className="fi-pager-info">Page {page} of {data.pages} · {data.total} records</span>
          <div className="fi-pager-btns">
            <button className="fi-pager-btn" onClick={() => setPage(p => p-1)} disabled={page===1}><ChevronLeft size={14} /></button>
            <button className="fi-pager-btn" onClick={() => setPage(p => p+1)} disabled={page===data.pages}><ChevronRight size={14} /></button>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Expense' : 'Add Expense'}>
        <ExpenseForm expense={editing} onSave={onSave} onCancel={() => setModalOpen(false)} />
      </Modal>

      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete Expense" width={380}>
        <p style={{ fontSize: 13, color: '#5a6a60', marginBottom: 18 }}>
          Delete <strong>{deleting?.category}</strong> expense of <strong>{formatCurrency(deleting?.amount)}</strong>? This cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="fi-btn-danger" style={{ flex: 1, justifyContent: 'center' }} onClick={confirmDelete}>Delete</button>
          <button className="fi-btn-secondary" onClick={() => setDeleting(null)}>Cancel</button>
        </div>
      </Modal>
    </div>
  )
}
