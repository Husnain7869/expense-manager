import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Eye, EyeOff, ArrowRight, TrendingUp, TrendingDown, Sparkles } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { getErrorMessage } from '../utils/helpers'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [form,    setForm]    = useState({ email: '', password: '' })
  const [show,    setShow]    = useState(false)
  const [loading, setLoading] = useState(false)
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault(); setLoading(true)
    try { await login(form.email, form.password); toast.success('Welcome back!'); navigate('/app') }
    catch (err) { toast.error(getErrorMessage(err)) }
    finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'grid', gridTemplateColumns:'1fr 1fr', fontFamily:'DM Sans, sans-serif' }}>
      {/* Left — dark teal */}
      <div style={{ background:'linear-gradient(160deg,#1a3a35 0%,#0d2420 55%,#1a3a35 100%)', display:'flex', alignItems:'stretch', position:'relative', overflow:'hidden' }}>
        {/* Glow blobs */}
        <div style={{ position:'absolute', top:-120, right:-120, width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(62,207,142,0.1) 0%,transparent 70%)' }} />
        <div style={{ position:'absolute', bottom:-100, left:-80, width:320, height:320, borderRadius:'50%', background:'radial-gradient(circle,rgba(251,191,36,0.06) 0%,transparent 70%)' }} />

        <div style={{ position:'relative', zIndex:1, display:'flex', flexDirection:'column', gap:36, padding:'52px 52px', width:'100%' }}>
          {/* Logo */}
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:40, height:40, background:'#111', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{ color:'#fff', fontSize:18, fontWeight:800 }}>)(</span>
            </div>
            <span style={{ fontSize:18, fontWeight:800, color:'#fff', letterSpacing:'-0.3px' }}>ExpenseIQ</span>
          </div>

          {/* Copy */}
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <h2 style={{ fontSize:'clamp(26px,3.5vw,38px)', fontWeight:800, color:'#fff', lineHeight:1.15, letterSpacing:'-0.5px' }}>
              Welcome back.<br />Your money awaits.
            </h2>
            <p style={{ fontSize:15, lineHeight:1.65, color:'rgba(255,255,255,0.52)', maxWidth:340 }}>
              Log in to see your AI-powered insights, spending overview, and monthly reports.
            </p>
          </div>

          {/* Mock card */}
          <div style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:16, padding:20 }}>
            <div style={{ fontSize:11, color:'rgba(255,255,255,0.45)', marginBottom:10 }}>This Month</div>
            <div style={{ display:'flex', gap:20, marginBottom:14 }}>
              {[{ icon:<TrendingUp size={13} color="#4caf84"/>, label:'Income', val:'$4,200' }, { icon:<TrendingDown size={13} color="#e06b6b"/>, label:'Expenses', val:'$1,830' }].map(s => (
                <div key={s.label}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:3 }}>{s.icon}<span style={{ fontSize:10, color:'rgba(255,255,255,0.45)' }}>{s.label}</span></div>
                  <div style={{ fontSize:20, fontWeight:700, color:'#fff', fontVariantNumeric: 'tabular-nums' }}>{s.val}</div>
                </div>
              ))}
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:7, background:'rgba(76,175,132,0.12)', borderRadius:8, padding:'8px 12px' }}>
              <Sparkles size={12} color="#4caf84" />
              <span style={{ fontSize:12, color:'rgba(255,255,255,0.65)' }}>AI: You're saving 56% this month 🎉</span>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display:'flex', marginTop:'auto', paddingTop:20, borderTop:'1px solid rgba(255,255,255,0.08)' }}>
            {[['5M+','Users'],['$2B+','Tracked'],['99.9%','Uptime']].map(([v,l]) => (
              <div key={l} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                <span style={{ fontSize:20, fontWeight:800, color:'#fff' }}>{v}</span>
                <span style={{ fontSize:11, color:'rgba(255,255,255,0.38)' }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div style={{ background:'#f6f8f5', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 32px' }}>
        <div style={{ width:'100%', maxWidth:400, display:'flex', flexDirection:'column', gap:28, animation:'fi-slideup 0.4s ease forwards' }}>
          <div>
            <h1 style={{ fontSize:26, fontWeight:800, color:'#0f1f1a', letterSpacing:'-0.5px' }}>Sign in to ExpenseIQ</h1>
            <p style={{ fontSize:14, color:'#7a9a8e', marginTop:6 }}>Enter your credentials to continue</p>
          </div>

          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:18 }}>
            <div>
              <label className="fi-form-label">Email address</label>
              <input className="fi-input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required autoFocus />
            </div>
            <div>
              <label className="fi-form-label">Password</label>
              <div style={{ position:'relative' }}>
                <input className="fi-input" type={show?'text':'password'} placeholder="••••••••" style={{ paddingRight:42 }} value={form.password} onChange={set('password')} required />
                <button type="button" onClick={() => setShow(s=>!s)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#7a9a8e', display:'flex', padding:2 }}>
                  {show ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
            </div>
            <button type="submit" className="fi-btn-primary" style={{ justifyContent:'center', padding:'13px', borderRadius:12, fontSize:14, marginTop:4, boxShadow:'0 4px 16px rgba(26,58,53,0.25)' }} disabled={loading}>
              {loading ? 'Signing in…' : <><span>Sign In</span><ArrowRight size={15}/></>}
            </button>
          </form>

          <p style={{ fontSize:14, color:'#7a9a8e', textAlign:'center' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color:'#0d3d3d', fontWeight:700, textDecoration:'none' }}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
