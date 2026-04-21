import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Eye, EyeOff, ArrowRight, Check } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { getErrorMessage } from '../utils/helpers'

const PERKS = [
  'Natural language expense logging via AI',
  'Smart categorisation & monthly insights',
  'Beautiful dashboard with real-time data',
  'Anomaly detection & spending alerts',
]

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate     = useNavigate()
  const [form,    setForm]    = useState({ email:'', username:'', full_name:'', password:'' })
  const [show,    setShow]    = useState(false)
  const [loading, setLoading] = useState(false)
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters')
    setLoading(true)
    try { await register(form); toast.success('Account created!'); navigate('/app') }
    catch (err) { toast.error(getErrorMessage(err)) }
    finally { setLoading(false) }
  }

  const pwStrength = form.password.length === 0 ? null : form.password.length < 8 ? 'weak' : form.password.length < 12 ? 'good' : 'strong'
  const pwColor    = { weak:'#e06b6b', good:'#fbbf24', strong:'#4caf84' }
  const pwWidth    = { weak:'30%', good:'65%', strong:'100%' }

  return (
    <div style={{ minHeight:'100vh', display:'grid', gridTemplateColumns:'1fr 1fr', fontFamily:'DM Sans, sans-serif' }}>
      {/* Left */}
      <div style={{ background:'linear-gradient(160deg,#1a3a35 0%,#0d2420 55%,#1a3a35 100%)', display:'flex', alignItems:'stretch', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-120, right:-120, width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(62,207,142,0.1) 0%,transparent 70%)' }} />
        <div style={{ position:'absolute', bottom:-100, left:-80, width:320, height:320, borderRadius:'50%', background:'radial-gradient(circle,rgba(251,191,36,0.06) 0%,transparent 70%)' }} />

        <div style={{ position:'relative', zIndex:1, display:'flex', flexDirection:'column', gap:36, padding:'52px 52px', width:'100%' }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:40, height:40, background:'#111', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{ color:'#fff', fontSize:18, fontWeight:800 }}>)(</span>
            </div>
            <span style={{ fontSize:18, fontWeight:800, color:'#fff', letterSpacing:'-0.3px' }}>ExpenseIQ</span>
          </div>

          <div>
            <h2 style={{ fontSize:'clamp(26px,3.5vw,38px)', fontWeight:800, color:'#fff', lineHeight:1.15, letterSpacing:'-0.5px', marginBottom:14 }}>
              Take control of<br />your finances today.
            </h2>
            <p style={{ fontSize:15, lineHeight:1.65, color:'rgba(255,255,255,0.52)', maxWidth:340 }}>
              Join thousands of users who track smarter, spend wiser, and save more — effortlessly.
            </p>
          </div>

          <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:12 }}>
            {PERKS.map(p => (
              <li key={p} style={{ display:'flex', alignItems:'flex-start', gap:10, fontSize:14, color:'rgba(255,255,255,0.72)' }}>
                <div style={{ width:20, height:20, borderRadius:'50%', background:'rgba(76,175,132,0.22)', border:'1px solid rgba(76,175,132,0.35)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, marginTop:1 }}>
                  <Check size={11} color="#4caf84" />
                </div>
                {p}
              </li>
            ))}
          </ul>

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

      {/* Right */}
      <div style={{ background:'#f6f8f5', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 32px' }}>
        <div style={{ width:'100%', maxWidth:400, display:'flex', flexDirection:'column', gap:26, animation:'fi-slideup 0.4s ease forwards' }}>
          <div>
            <h1 style={{ fontSize:26, fontWeight:800, color:'#0f1f1a', letterSpacing:'-0.5px' }}>Create your account</h1>
            <p style={{ fontSize:14, color:'#7a9a8e', marginTop:6 }}>Free forever · No credit card needed</p>
          </div>

          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div>
              <label className="fi-form-label">Full Name</label>
              <input className="fi-input" type="text"  value={form.full_name} onChange={set('full_name')} autoFocus />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div>
                <label className="fi-form-label">Username</label>
                <input className="fi-input" type="text"  value={form.username} onChange={set('username')} required minLength={3} />
              </div>
              <div>
                <label className="fi-form-label">Email</label>
                <input className="fi-input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
              </div>
            </div>
            <div>
              <label className="fi-form-label">Password</label>
              <div style={{ position:'relative' }}>
                <input className="fi-input" type={show?'text':'password'} placeholder="Min. 8 characters" style={{ paddingRight:42 }} value={form.password} onChange={set('password')} required minLength={8} />
                <button type="button" onClick={() => setShow(s=>!s)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#7a9a8e', display:'flex', padding:2 }}>
                  {show ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
              {pwStrength && (
                <div style={{ marginTop:6 }}>
                  <div style={{ height:3, borderRadius:999, background:'#e8ede9', overflow:'hidden' }}>
                    <div style={{ height:'100%', borderRadius:999, background:pwColor[pwStrength], width:pwWidth[pwStrength], transition:'width 0.3s, background 0.3s' }} />
                  </div>
                  <span style={{ fontSize:10, color:pwColor[pwStrength], marginTop:3, display:'block' }}>{pwStrength.charAt(0).toUpperCase()+pwStrength.slice(1)} password</span>
                </div>
              )}
            </div>
            <button type="submit" className="fi-btn-primary" style={{ justifyContent:'center', padding:'13px', borderRadius:12, fontSize:14, marginTop:4, boxShadow:'0 4px 16px rgba(26,58,53,0.25)' }} disabled={loading}>
              {loading ? 'Creating account…' : <><span>Create Account</span><ArrowRight size={15}/></>}
            </button>
          </form>

          <p style={{ fontSize:14, color:'#7a9a8e', textAlign:'center' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color:'#0d3d3d', fontWeight:700, textDecoration:'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
