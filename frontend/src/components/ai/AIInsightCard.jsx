import React, { useEffect, useState } from 'react'
import { Sparkles, AlertTriangle, RefreshCw } from 'lucide-react'
import api from '../../utils/api'

export default function AIInsightCard() {
  const [insight, setInsight] = useState(null)
  const [anomaly, setAnomaly] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  const load = async () => {
    setLoading(true); setError(null)
    try {
      const { data } = await api.get('/ai/insights')
      setInsight(data.insight); setAnomaly(data.anomaly)
    } catch (err) {
      setError(err?.response?.status === 503 ? 'configure' : 'error')
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])
  if (error === 'configure') return null

  return (
    <div className="fi-card-dark" style={{ padding: '18px 20px' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:7 }}>
          <Sparkles size={14} color="#4caf84" />
          <span style={{ fontSize:13, fontWeight:600, color:'#fff' }}>AI Insight</span>
        </div>
        <button onClick={load} disabled={loading} style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.4)', padding:2, display:'flex' }}>
          <RefreshCw size={12} style={{ animation: loading ? 'fi-spin 0.7s linear infinite' : 'none' }} />
        </button>
      </div>

      {loading
        ? <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
            {[72, 90, 56].map(w => <div key={w} style={{ height:10, borderRadius:6, background:'rgba(255,255,255,0.1)', width:`${w}%` }} />)}
          </div>
        : error
          ? <p style={{ fontSize:13, color:'rgba(255,255,255,0.45)' }}>Could not load insight right now.</p>
          : <>
              <p style={{ fontSize:13, color:'rgba(255,255,255,0.75)', lineHeight:1.6, whiteSpace:'pre-wrap' }}>{insight}</p>
              {anomaly && (
                <div style={{ display:'flex', alignItems:'flex-start', gap:8, marginTop:12, background:'rgba(251,191,36,0.12)', borderRadius:10, padding:'10px 12px' }}>
                  <AlertTriangle size={13} color="#fbbf24" style={{ flexShrink:0, marginTop:1 }} />
                  <span style={{ fontSize:12, color:'#fbbf24', lineHeight:1.5 }}>{anomaly}</span>
                </div>
              )}
            </>
      }
    </div>
  )
}
