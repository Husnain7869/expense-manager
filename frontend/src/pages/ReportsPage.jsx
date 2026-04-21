import React, { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown, CheckCircle, AlertCircle, Sparkles, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
         PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts'
import api from '../utils/api'
import { formatCurrency, CATEGORY_COLORS } from '../utils/helpers'

const YEARS = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

const TOOLTIP_STYLE = {
  background: '#fdfdf8', border: '1px solid #e8e8e2', borderRadius: 10,
  fontSize: 12, fontFamily: 'DM Sans, sans-serif',
  boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
}

export default function ReportsPage() {
  const [year,    setYear]    = useState(new Date().getFullYear())
  const [report,  setReport]  = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get('/dashboard/reports/yearly', { params: { year } })
      .then(r => setReport(r.data))
      .finally(() => setLoading(false))
  }, [year])

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:320 }}>
      <div className="fi-spinner" />
    </div>
  )

  const monthly = report?.monthly_summaries?.map(m => ({
    name: m.month_name,
    Income: m.total_income,
    Expenses: m.total_expenses,
    Savings: Math.max(0, m.balance),
  })) || []

  const pieData  = report?.category_breakdown?.map(c => ({ name: c.category, value: c.total })) || []
  const totalIncome   = monthly.reduce((s, m) => s + m.Income, 0)
  const totalExpenses = monthly.reduce((s, m) => s + m.Expenses, 0)
  const savingsRate   = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : 0
  const netWorth      = totalIncome - totalExpenses

  return (
    <div className="fi-page fi-page-anim">
      {/* Header */}
      <div className="fi-page-header">
        <div>
          <h1 className="fi-page-title">Reports</h1>
          <p className="fi-page-sub">Financial analysis · {year}</p>
        </div>
        <select className="fi-input" style={{ width: 110 }} value={year} onChange={e => setYear(+e.target.value)}>
          {YEARS.map(y => <option key={y}>{y}</option>)}
        </select>
      </div>

      {/* KPI cards */}
      <div className="fi-stats-grid fi-stats-grid-4">
        {[
          { label:'Net Balance',    value:formatCurrency(netWorth),     change:'+this year', color:'#0f1f1a', up:true  },
          { label:'Total Income',   value:formatCurrency(totalIncome),  change:'',           color:'#1a7a52', up:true  },
          { label:'Total Expenses', value:formatCurrency(totalExpenses),change:'',           color:'#b03030', up:false },
          { label:'Savings Rate',   value:`${savingsRate}%`,            change:'of income',  color:'#0d3d3d', up:true  },
        ].map(k => (
          <div key={k.label} className="fi-card" style={{ padding: '18px 20px' }}>
            <p style={{ fontSize: 11, color: '#8aaa96', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>{k.label}</p>
            <p style={{ fontSize: 26, fontWeight: 300, color: k.color, letterSpacing: '-0.5px' }}>{k.value}</p>
            {k.change && (
              <div style={{ display:'flex', alignItems:'center', gap: 4, marginTop: 4 }}>
                {k.up ? <ArrowUpRight size={12} color="#1a7a52"/> : <ArrowDownRight size={12} color="#b03030"/>}
                <span style={{ fontSize: 11, color: k.up ? '#1a7a52' : '#b03030' }}>{k.change}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Bar chart + AI insight */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
        <div className="fi-card" style={{ padding: '18px 20px' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
            <span className="fi-label">Income vs Expenses — {year}</span>
            <div style={{ display:'flex', gap:16, fontSize:11, color:'#7a9a8e' }}>
              <div style={{ display:'flex', alignItems:'center', gap:5 }}><div style={{ width:10, height:10, background:'#0d3d3d', borderRadius:2 }}/> Income</div>
              <div style={{ display:'flex', alignItems:'center', gap:5 }}><div style={{ width:10, height:10, background:'#2dd4bf', opacity:.7, borderRadius:2 }}/> Expenses</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthly} margin={{ top:4, right:4, left:-20, bottom:0 }} barGap={3}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e2" />
              <XAxis dataKey="name" tick={{ fontSize:10, fill:'#8aaa96' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize:10, fill:'#8aaa96' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => formatCurrency(v)} />
              <Bar dataKey="Income"   fill="#0d3d3d" radius={[4,4,0,0]} maxBarSize={28} />
              <Bar dataKey="Expenses" fill="#2dd4bf" fillOpacity={0.65} radius={[4,4,0,0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* AI insight panel */}
        <div className="fi-card-dark" style={{ padding: '20px 20px', display:'flex', flexDirection:'column', gap:12 }}>
          <div style={{ display:'flex', alignItems:'center', gap:7 }}>
            <Sparkles size={14} color="#4caf84" />
            <span style={{ fontSize:13, fontWeight:600, color:'#fff' }}>AI Insights</span>
          </div>
          {[
            { icon:<TrendingUp size={13} color="#4caf84"/>, text:'Income performance looks strong this year.' },
            { icon:<AlertCircle size={13} color="#fbbf24"/>, text:`Food & dining is your top expense. Consider meal-prepping.` },
            { icon:<CheckCircle size={13} color="#4caf84"/>, text:`${savingsRate}% savings rate — great job keeping expenses in check!` },
          ].map(({ icon, text }, i) => (
            <div key={i} className="insight-bullet">{icon}<span>{text}</span></div>
          ))}
          {/* Goal bars */}
          <div style={{ marginTop: 4, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 14 }}>
            {[
              { label:'Monthly Goal', cur: totalIncome/12, target: (totalIncome/12)*1.2 },
              { label:'Savings Goal', cur: netWorth,       target: netWorth * 1.3 },
            ].map(g => (
              <div key={g.label} className="goal-row">
                <div className="goal-label">
                  <span className="goal-name">{g.label}</span>
                  <span className="goal-val">{Math.min(100, ((g.cur/Math.max(g.target,1))*100).toFixed(0))}%</span>
                </div>
                <div style={{ height:5, borderRadius:999, background:'rgba(255,255,255,0.1)', overflow:'hidden' }}>
                  <div style={{ height:'100%', borderRadius:999, background:'#4caf84', width:`${Math.min(100,(g.cur/Math.max(g.target,1))*100)}%`, transition:'width 0.6s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Savings line + category breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="fi-card" style={{ padding: '18px 20px' }}>
          <span className="fi-label" style={{ display:'block', marginBottom:14 }}>Monthly Net Savings</span>
          <ResponsiveContainer width="100%" height={190}>
            <LineChart data={monthly} margin={{ top:4, right:4, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e2" />
              <XAxis dataKey="name" tick={{ fontSize:10, fill:'#8aaa96' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize:10, fill:'#8aaa96' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => formatCurrency(v)} />
              <Line type="monotone" dataKey="Savings" stroke="#0d3d3d" strokeWidth={2} dot={{ r:3, fill:'#0d3d3d', strokeWidth:0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="fi-card" style={{ padding: '18px 20px' }}>
          <span className="fi-label" style={{ display:'block', marginBottom:14 }}>Category Breakdown</span>
          {report?.category_breakdown?.length === 0
            ? <div className="fi-empty" style={{ padding:'24px 0' }}><p style={{ fontSize:13 }}>No data</p></div>
            : <div style={{ display:'flex', flexDirection:'column', gap:10, maxHeight:220, overflowY:'auto' }}>
                {report.category_breakdown.map(cat => (
                  <div key={cat.category}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:4 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                        <div style={{ width:8, height:8, borderRadius:'50%', background:CATEGORY_COLORS[cat.category]||'#94a3b8', flexShrink:0 }} />
                        <span style={{ fontSize:13, color:'#1a2828' }}>{cat.category}</span>
                        <span style={{ fontSize:11, color:'#8aaa96' }}>({cat.count})</span>
                      </div>
                      <span style={{ fontSize:12, fontVariantNumeric: 'tabular-nums', color:'#5a6a60' }}>{formatCurrency(cat.total)} · {cat.percentage}%</span>
                    </div>
                    <div className="fi-progress-track">
                      <div className="fi-progress-fill" style={{ width:`${cat.percentage}%`, background:CATEGORY_COLORS[cat.category]||'#94a3b8' }} />
                    </div>
                  </div>
                ))}
              </div>
          }
        </div>
      </div>

      {/* Spending distribution pie */}
      {pieData.length > 0 && (
        <div className="fi-card" style={{ padding: '18px 20px' }}>
          <span className="fi-label" style={{ display:'block', marginBottom:14 }}>Spending Distribution</span>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} innerRadius={44} dataKey="value" paddingAngle={2}>
                {pieData.map(e => <Cell key={e.name} fill={CATEGORY_COLORS[e.name]||'#94a3b8'} />)}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => formatCurrency(v)} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:11, fontFamily:'DM Sans, sans-serif' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
