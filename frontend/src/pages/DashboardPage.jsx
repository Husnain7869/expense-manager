import React, { useEffect, useState } from 'react'
import { ChevronRight, Plus, TrendingDown, ArrowUpRight, AlertCircle, RefreshCw, Sparkles, AlertTriangle, Target } from 'lucide-react'
import { AreaChart, Area, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import api from '../utils/api'
import { formatCurrency, CATEGORY_COLORS } from '../utils/helpers'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function Sparkline({ data, color }) {
  return (
    <ResponsiveContainer width="100%" height={52}>
      <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`g${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="10%" stopColor={color} stopOpacity={0.2} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5}
          fill={`url(#g${color.replace('#','')})`} dot={false} />
        <Tooltip contentStyle={{ display: 'none' }} cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: '3 2' }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

function DonutChart({ available, planned, other }) {
  const total = Math.max(available + planned + other, 1)
  const data = [
    { name: 'Available', value: Math.max(available, 0), fill: '#0d3d3d' },
    { name: 'Planned',   value: Math.max(planned,   0), fill: '#2dd4bf' },
    { name: 'Other',     value: Math.max(other,     0), fill: '#fbbf24' },
  ]
  return (
    <div style={{ position: 'relative', width: 200, height: 200, margin: '0 auto' }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={64} outerRadius={92}
            startAngle={220} endAngle={-40} paddingAngle={2} dataKey="value" strokeWidth={0}>
            {data.map(d => <Cell key={d.name} fill={d.fill} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="donut-center">
        <span style={{ fontSize: 22, fontWeight: 700, color: '#0f1f1a', letterSpacing: '-0.5px' }}>{formatCurrency(available)}</span>
        <span style={{ fontSize: 11, color: '#7a9a8e', marginTop: 2 }}>Available balance</span>
      </div>
    </div>
  )
}

function FinanceGroup({ label, value, children }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="fi-collapse-btn" onClick={() => setOpen(o => !o)}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#1a2828' }}>
          <ChevronRight size={13} style={{ transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 0.18s', color: '#7a9a8e' }} />
          {label}
        </span>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#1a2828',fontVariantNumeric: 'tabular-nums' }}>{value}</span>
      </button>
      {open && children}
    </>
  )
}

function AIInsightMini() {
  const [insight, setInsight] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState(false)

  const load = async () => {
    setLoading(true); setErr(false)
    try {
      const { data } = await api.get('/ai/insights')
      setInsight(data.insight)
    } catch {
      setErr(true)
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])
  if (err) return null

  return (
    <div className="fi-card-dark" style={{ padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Sparkles size={14} color="#4caf84" />
          <span style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>AI Insight</span>
        </div>
        <button onClick={load} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.45)', padding: 2 }}>
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>
      {loading
        ? <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[70, 90, 55].map(w => <div key={w} style={{ height: 10, borderRadius: 6, background: 'rgba(255,255,255,0.1)', width: `${w}%` }} />)}
          </div>
        : <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)', lineHeight: 1.55 }}>{insight}</p>
      }
    </div>
  )
}

// ── Budget alert widget for dashboard ─────────────────────────────────────
function BudgetAlertWidget({ onNavigate }) {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/budgets/status')
      .then(r => {
        const danger = r.data.budgets.filter(b => b.status === 'danger' || b.status === 'exceeded')
        setAlerts(danger)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading || alerts.length === 0) return null

  return (
    <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 16, padding: '14px 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <AlertTriangle size={14} color="#d97706" />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#92660a' }}>
            {alerts.length} budget alert{alerts.length > 1 ? 's' : ''}
          </span>
        </div>
        <button onClick={() => onNavigate('/app/budgets')} style={{ fontSize: 11, color: '#0d3d3d', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3 }}>
          View all <ChevronRight size={11} />
        </button>
      </div>
      {alerts.slice(0, 3).map(a => (
        <div key={a.category} style={{ fontSize: 12, color: '#78450a', marginBottom: 4, display: 'flex', alignItems: 'flex-start', gap: 5 }}>
          <span style={{ flexShrink: 0 }}>•</span>{a.alert}
        </div>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [summary, setSummary] = useState(null)
  const [report,  setReport]  = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/dashboard/summary'), api.get('/dashboard/reports/yearly')])
      .then(([s, r]) => { setSummary(s.data); setReport(r.data) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 320 }}>
      <div className="fi-spinner" />
    </div>
  )

  const sparkIncome  = report?.monthly_summaries?.map(m => ({ v: m.total_income }))   || Array(12).fill({ v: 0 })
  const sparkExpense = report?.monthly_summaries?.map(m => ({ v: m.total_expenses })) || Array(12).fill({ v: 0 })
  const topCats      = report?.category_breakdown?.slice(0, 3) || []
  const available    = summary?.this_month_balance  ?? 0
  const planned      = summary?.this_month_expenses ?? 0
  const other        = Math.max(0, (summary?.balance ?? 0) - available - planned)

  return (
    <div className="fi-page fi-page-anim">
      {/* Greeting */}
      <div className="fi-page-header">
        <div>
          <h1 className="fi-page-title">{greeting()}, {user?.full_name?.split(' ')[0] || user?.username}</h1>
          <p className="fi-page-sub">Financial overview · {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
        </div>
        <button className="fi-btn-primary" onClick={() => navigate('/app/expenses')}>
          <Plus size={14} /> New Transaction
        </button>
      </div>

      {/* 3-col grid */}
      <div className="db-3col-grid">

        {/* Col 1: Income + Strategy */}
        <div className="col-income" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="fi-card" style={{ padding: '18px 20px' }}>
            <div className="fi-card-header">
              <span className="fi-label">Income</span>
              <button className="fi-meta" onClick={() => navigate('/app/income')}>This month <ChevronRight size={11} /></button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span className="fi-big-num">{formatCurrency(summary?.this_month_income)}</span>
              <span className="fi-badge fi-badge-green">
                <ArrowUpRight size={10} />
                {summary?.total_income > 0 ? `${((summary.this_month_income / summary.total_income) * 100).toFixed(1)}%` : '0%'}
              </span>
            </div>
            <Sparkline data={sparkIncome} color="#0d3d3d" />
          </div>

          <div className="fi-card" style={{ padding: '18px 20px' }}>
            <div className="fi-card-header">
              <span className="fi-label">Expense Strategy</span>
              <button className="fi-meta" onClick={() => navigate('/app/expenses')}>View <ChevronRight size={11} /></button>
            </div>
            <span className="fi-big-num">{formatCurrency(summary?.total_expenses)}</span>
            <p style={{ fontSize: 11, color: '#8aaa96', margin: '4px 0 14px' }}>Monthly insight</p>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 80 }}>
              {topCats.length === 0
                ? <span style={{ fontSize: 12, color: '#8aaa96' }}>No data yet</span>
                : topCats.map((cat, i) => {
                    const maxVal = topCats[0]?.total || 1
                    const pct = Math.max(22, (cat.total / maxVal) * 100)
                    const cols = ['#0d3d3d', '#5aada0', '#a8d5cc']
                    return (
                      <div key={cat.category} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                        <span style={{ fontSize: 9, color: '#8aaa96', fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(cat.total)}</span>
                        <div style={{ width: '100%', height: `${pct}%`, minHeight: 18, background: cols[i], borderRadius: '6px 6px 0 0' }} />
                        <span style={{ fontSize: 9, color: '#8aaa96' }}>{cat.category.slice(0, 5)}</span>
                      </div>
                    )
                  })
              }
            </div>
          </div>
        </div>
        </div>

        {/* Col 2: Donut + Money Flow */}
        <div className="col-overview" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="fi-card" style={{ padding: '18px 20px' }}>
            <div className="fi-card-header">
              <span className="fi-label">Overview</span>
              <button className="fi-meta" onClick={() => navigate('/app/reports')}>View details <ChevronRight size={11} /></button>
            </div>
            <DonutChart available={available} planned={planned} other={other} />
            <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 14 }}>
              {[['#0d3d3d','Available'],['#2dd4bf','Planned'],['#fbbf24','Other']].map(([c,l]) => (
                <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
                  <span style={{ fontSize: 11, color: '#7a9a8e' }}>{l}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="fi-card" style={{ padding: '18px 20px' }}>
            <div className="fi-card-header">
              <span className="fi-label">Money Flow</span>
              <button className="fi-meta" onClick={() => navigate('/app/transactions')}>Past 30 days <ChevronRight size={11} /></button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span className="fi-big-num">{formatCurrency(summary?.this_month_expenses)}</span>
              <span className="fi-badge fi-badge-red">
                <TrendingDown size={10} />
                {summary?.total_expenses > 0 ? `${((summary.this_month_expenses / summary.total_expenses) * 100).toFixed(1)}%` : '0%'}
              </span>
            </div>
            <Sparkline data={sparkExpense} color="#e06b6b" />
          </div>
        </div>
        </div>
        {/* Col 3: My Finances */}
        <div className="col-finances" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="fi-card" style={{ padding: '18px 20px' }}>
            <div className="fi-card-header">
              <span className="fi-label">My Finances</span>
            </div>
            <div style={{ borderBottom: '1px solid rgba(26,58,53,0.07)', paddingBottom: 10, marginBottom: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1a2828' }}>⊕ Wealth Overview</span>
                <span style={{ fontSize: 13, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: '#1a2828' }}>{formatCurrency(summary?.balance)}</span>
              </div>
            </div>
            <FinanceGroup label="Income (Total)" value={formatCurrency(summary?.total_income)}>
              {[
                ['This Month', formatCurrency(summary?.this_month_income)],
                ['Savings (est.)', formatCurrency((summary?.total_income ?? 0) * 0.3)],
              ].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0 6px 18px' }}>
                  <span style={{ fontSize: 12, color: '#7a9a8e' }}>{l}</span>
                  <span style={{ fontSize: 12, color: '#7a9a8e', fontVariantNumeric: 'tabular-nums' }}>{v}</span>
                </div>
              ))}
            </FinanceGroup>
            <FinanceGroup label="Expenses (Total)" value={formatCurrency(summary?.total_expenses)}>
              {[
                ['This Month', formatCurrency(summary?.this_month_expenses)],
                ['Balance', formatCurrency(summary?.this_month_balance)],
              ].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0 6px 18px' }}>
                  <span style={{ fontSize: 12, color: '#7a9a8e' }}>{l}</span>
                  <span style={{ fontSize: 12, color: '#7a9a8e', fontVariantNumeric: 'tabular-nums' }}>{v}</span>
                </div>
              ))}
            </FinanceGroup>
          </div>
          </div>

          {/* AI Insight */}
          <AIInsightMini />
        </div>
      </div>

    </div>
  )
}
