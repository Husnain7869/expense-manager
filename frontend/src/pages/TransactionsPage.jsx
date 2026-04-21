import React, { useEffect, useState, useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import api from '../utils/api'
import { formatCurrency, formatDate, CATEGORY_COLORS, SOURCE_COLORS } from '../utils/helpers'
import { TxIcon } from '../utils/categoryIcons'

export default function TransactionsPage() {
  const [expenses, setExpenses] = useState({ items: [], total: 0, pages: 0 })
  const [incomes,  setIncomes]  = useState({ items: [], total: 0, pages: 0 })
  const [type,     setType]     = useState('all')
  const [page,     setPage]     = useState(1)
  const [filters,  setFilters]  = useState({ start_date: '', end_date: '', sort_order: 'desc' })
  const [loading,  setLoading]  = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, per_page: 20, sort_by: 'date', ...filters }
      Object.keys(params).forEach(k => !params[k] && delete params[k])
      const [eRes, iRes] = await Promise.all([
        type !== 'income'  ? api.get('/expenses', { params }) : Promise.resolve({ data: { items:[], total:0, pages:0 } }),
        type !== 'expense' ? api.get('/incomes',  { params }) : Promise.resolve({ data: { items:[], total:0, pages:0 } }),
      ])
      setExpenses(eRes.data); setIncomes(iRes.data)
    } finally { setLoading(false) }
  }, [page, filters, type])

  useEffect(() => { load() }, [load])

  const setFilter = (k) => (e) => { setFilters(f => ({ ...f, [k]: e.target.value })); setPage(1) }

  // Build merged list — no _icon field needed, TxIcon handles rendering
  const displayItems = [
    ...(type !== 'income'  ? expenses.items.map(e => ({ ...e, _type:'expense', _label:e.category, _color:CATEGORY_COLORS[e.category] })) : []),
    ...(type !== 'expense' ? incomes.items.map(i  => ({ ...i, _type:'income',  _label:i.source,   _color:SOURCE_COLORS[i.source]     })) : []),
  ].sort((a, b) => filters.sort_order === 'desc'
    ? new Date(b.date) - new Date(a.date)
    : new Date(a.date) - new Date(b.date))

  const totalPages = Math.max(expenses.pages, incomes.pages)
  const totalCount = type === 'expense' ? expenses.total : type === 'income' ? incomes.total : expenses.total + incomes.total

  return (
    <div className="fi-page fi-page-anim">
      <div className="fi-page-header">
        <div>
          <h1 className="fi-page-title">Transactions</h1>
          <p className="fi-page-sub">{totalCount} records</p>
        </div>
      </div>

      {/* Filters */}
      <div className="fi-card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div className="fi-toggle">
            {['all','expense','income'].map(t => (
              <button key={t} className={`fi-toggle-opt ${type===t?'fi-toggle-opt--on':''}`}
                onClick={() => { setType(t); setPage(1) }}>
                {t==='all'?'All':t==='expense'?'Expenses':'Income'}
              </button>
            ))}
          </div>
          <input className="fi-input" style={{ width: 148 }} type="date" value={filters.start_date} onChange={setFilter('start_date')} />
          <input className="fi-input" style={{ width: 148 }} type="date" value={filters.end_date}   onChange={setFilter('end_date')} />
          <div className="fi-toggle">
            {['desc','asc'].map(v => (
              <button key={v} className={`fi-toggle-opt ${filters.sort_order===v?'fi-toggle-opt--on':''}`}
                onClick={() => { setFilters(f => ({...f, sort_order:v})); setPage(1) }}>
                {v==='desc'?'Newest':'Oldest'}
              </button>
            ))}
          </div>
          {(filters.start_date || filters.end_date) && (
            <button className="fi-btn-secondary" style={{ fontSize: 12, padding: '6px 12px' }}
              onClick={() => { setFilters({ start_date:'', end_date:'', sort_order:'desc' }); setPage(1) }}>
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="fi-card" style={{ overflow: 'hidden' }}>
        <div className="fi-table-head" style={{ gridTemplateColumns: '60px 1.8fr 2fr 1.2fr 1.2fr' }}>
          <span>Type</span><span>Category</span><span>Description</span><span>Date</span>
          <span style={{ textAlign: 'right' }}>Amount</span>
        </div>
        {loading
          ? <div className="fi-empty"><div className="fi-spinner" /></div>
          : displayItems.length === 0
            ? <div className="fi-empty"><span style={{ fontSize: 32 }}>📋</span><p style={{ fontSize: 13 }}>No transactions found</p></div>
            : displayItems.map((tx, i) => (
              <div key={`${tx._type}-${tx.id}-${i}`} className="fi-table-row"
                style={{ gridTemplateColumns: '60px 1.8fr 2fr 1.2fr 1.2fr' }}>
                <span className="fi-badge" style={tx._type === 'income'
                  ? { background: '#d4f5e6', color: '#1a7a52' }
                  : { background: '#fde8e8', color: '#b03030' }}>
                  {tx._type === 'income' ? '+' : '−'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <TxIcon type={tx._type} label={tx._label} />
                  <span className="fi-cat-pill"
                    style={{ background: (tx._color||'#94a3b8')+'20', color: tx._color||'#94a3b8' }}>
                    {tx._label}
                  </span>
                </div>
                <span style={{ fontSize:13, color:'#5a6a60', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                  {tx.description || '—'}
                </span>
                <span style={{ fontSize: 13, color: '#7a9a8e' }}>{formatDate(tx.date)}</span>
               <span style={{
               fontSize: 13,
               fontWeight: 600,
               color: tx._type === 'income' ? '#1a7a52' : '#b03030',
               textAlign: 'right',
               fontVariantNumeric: 'tabular-nums'
               }}>
              {tx._type === 'income' ? '+' : '−'}{formatCurrency(tx.amount)}
              </span>
              </div>
            ))
        }
      </div>

      {totalPages > 1 && (
        <div className="fi-pager">
          <span className="fi-pager-info">Page {page} of {totalPages}</span>
          <div className="fi-pager-btns">
            <button className="fi-pager-btn" onClick={() => setPage(p => p-1)} disabled={page===1}><ChevronLeft size={14} /></button>
            <button className="fi-pager-btn" onClick={() => setPage(p => p+1)} disabled={page===totalPages}><ChevronRight size={14} /></button>
          </div>
        </div>
      )}
    </div>
  )
}
