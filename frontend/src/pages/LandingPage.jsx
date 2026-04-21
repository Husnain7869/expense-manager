/**
 * LandingPage.jsx — ExpenseIQ
 * Dark cinematic landing page: nature backgrounds, AI-forward messaging,
 * gorgeous portrait photography, animated UI mockups.
 * Inspired by Synergeus reference design.
 */
import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles, ArrowRight, Brain, BarChart3, Camera,
  TrendingUp, TrendingDown, MessageSquare, Zap,
  ChevronDown, Star, Check,
} from 'lucide-react'

/* ─────────────────────────────────────────────────────────────────────────────
   UNSPLASH image URLs — all free-to-use, high quality
   ───────────────────────────────────────────────────────────────────────────── */
const HERO_BG      = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1800&q=80'   // lush misty mountains
const HERO_WOMAN   = 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600&q=80'    // elegant woman portrait
const ANALYTICS_BG = 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1400&q=80'  // aerial green hills
const AI_WOMAN     = 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=500&q=80'   // confident woman smiling
const TESTIMONIAL_1= 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&q=80'   // professional woman 1
const TESTIMONIAL_2= 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80'   // man portrait
const TESTIMONIAL_3= 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&q=80'   // woman smiling
const FOOTER_BG    = 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=1400&q=80'  // rolling green hills

/* ─────────────────────────────────────────────────────────────────────────────
   HELPER COMPONENTS
   ───────────────────────────────────────────────────────────────────────────── */

function NavBar({ scrolled }) {
  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      padding: scrolled ? '14px 0' : '22px 0',
      background: scrolled ? 'rgba(8,10,8,0.85)' : 'transparent',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : 'none',
      transition: 'all 0.35s ease',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px', display: 'flex', alignItems: 'center', gap: 40 }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flex: '0 0 auto' }}>
          <div style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.12)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontSize: 16, fontWeight: 800 }}>)(</span>
          </div>
          <span style={{ color: '#fff', fontSize: 17, fontWeight: 700, letterSpacing: '-0.3px' }}>ExpenseIQ</span>
        </div>

        {/* Links */}
        <div style={{ display: 'flex', gap: 28, marginLeft: 8, flex: 1 }}>
          {['Features', 'AI Intelligence', 'How it works'].map(l => (
            <a key={l} href="#" style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14, fontWeight: 500, textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => e.target.style.color = '#fff'}
              onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.65)'}>
              {l}
            </a>
          ))}
        </div>

        {/* CTAs */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <Link to="/login" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: 500, textDecoration: 'none', padding: '8px 16px', borderRadius: 8, transition: 'color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.7)'}>
            Login
          </Link>
          <Link to="/register" style={{
            background: '#fff', color: '#0a0f0a', fontSize: 14, fontWeight: 700,
            textDecoration: 'none', padding: '9px 22px', borderRadius: 10,
            display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#e8f5e9'; e.currentTarget.style.transform = 'translateY(-1px)' }}
          onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.transform = 'none' }}>
            Get started <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </nav>
  )
}

/* Animated AI typing line */
function AILine({ lines, speed = 50 }) {
  const [lineIdx, setLineIdx] = useState(0)
  const [charIdx, setCharIdx] = useState(0)
  const [displayed, setDisplayed] = useState('')

  useEffect(() => {
    const current = lines[lineIdx]
    if (charIdx < current.length) {
      const t = setTimeout(() => {
        setDisplayed(current.slice(0, charIdx + 1))
        setCharIdx(c => c + 1)
      }, speed)
      return () => clearTimeout(t)
    } else {
      const t = setTimeout(() => {
        setLineIdx(i => (i + 1) % lines.length)
        setCharIdx(0)
        setDisplayed('')
      }, 2200)
      return () => clearTimeout(t)
    }
  }, [charIdx, lineIdx, lines, speed])

  return (
    <span style={{ color: '#4caf84' }}>
      {displayed}<span style={{ animation: 'lp2-blink 1s infinite', opacity: charIdx % 2 === 0 ? 1 : 0 }}>|</span>
    </span>
  )
}

/* Dashboard mockup card */
function DashMockup() {
  return (
    <div style={{
      background: 'rgba(12,20,14,0.92)', borderRadius: 20,
      border: '1px solid rgba(255,255,255,0.1)',
      padding: '20px', width: 280,
      boxShadow: '0 32px 80px rgba(0,0,0,0.5)',
      backdropFilter: 'blur(20px)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: 1 }}>Monthly Overview</span>
        <span style={{ fontSize: 10, background: 'rgba(76,175,132,0.2)', color: '#4caf84', padding: '2px 8px', borderRadius: 999, fontWeight: 600 }}>LIVE</span>
      </div>
      <div style={{ fontSize: 30, fontWeight: 300, color: '#fff', letterSpacing: '-1px', marginBottom: 18, fontVariantNumeric: 'tabular-nums' }}>$14,250.00</div>
      {[
        { label: 'Income', val: '$16,500', color: '#4caf84', pct: 82 },
        { label: 'Investment', val: '$4,250', color: '#7dd3fc', pct: 35 },
        { label: 'Expenses', val: '$8,200', color: '#f87171', pct: 52 },
      ].map(r => (
        <div key={r.label} style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{r.label}</span>
            <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums', color: '#fff', fontWeight: 600 }}>{r.val}</span>
          </div>
          <div style={{ height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.06)' }}>
            <div style={{ height: '100%', borderRadius: 999, background: r.color, width: `${r.pct}%`, transition: 'width 1.5s ease' }} />
          </div>
        </div>
      ))}
      <div style={{ marginTop: 16, background: 'rgba(76,175,132,0.1)', borderRadius: 10, padding: '10px 12px', border: '1px solid rgba(76,175,132,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Sparkles size={12} color="#4caf84" />
          <span style={{ fontSize: 11, color: '#4caf84', fontWeight: 600 }}>AI Insight</span>
        </div>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 5, lineHeight: 1.5 }}>
          You're saving 48% more than last month. Keep it up! 🎉
        </p>
      </div>
    </div>
  )
}

/* Small floating chat bubble */
function ChatBubble({ text, delay = 0 }) {
  return (
    <div style={{
      background: 'rgba(12,20,14,0.9)', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 14, borderBottomRightRadius: 3, padding: '10px 14px',
      fontSize: 12, color: 'rgba(255,255,255,0.85)', maxWidth: 220, lineHeight: 1.5,
      backdropFilter: 'blur(12px)',
      animation: `lp2-floatIn 0.6s ease ${delay}ms both`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
        <div style={{ width: 16, height: 16, borderRadius: 4, background: '#0d3d3d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Sparkles size={9} color="#4caf84" />
        </div>
        <span style={{ fontSize: 10, color: '#4caf84', fontWeight: 600 }}>ExpenseIQ AI</span>
      </div>
      {text}
    </div>
  )
}

/* Feature card with dark glass styling */
function FeatureCard({ icon: Icon, iconColor, iconBg, title, desc, badge }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 20, padding: '28px 26px',
      backdropFilter: 'blur(12px)',
      transition: 'all 0.25s ease',
      cursor: 'default',
    }}
    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'translateY(-4px)' }}
    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.transform = 'none' }}>
      {badge && (
        <span style={{ fontSize: 10, fontWeight: 700, background: 'rgba(76,175,132,0.2)', color: '#4caf84', padding: '3px 10px', borderRadius: 999, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16, display: 'inline-block' }}>
          {badge}
        </span>
      )}
      <div style={{ width: 48, height: 48, borderRadius: 14, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
        <Icon size={22} color={iconColor} strokeWidth={1.6} />
      </div>
      <h3 style={{ fontSize: 17, fontWeight: 700, color: '#fff', marginBottom: 10, lineHeight: 1.3 }}>{title}</h3>
      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', lineHeight: 1.7 }}>{desc}</p>
    </div>
  )
}

/* Testimonial card */
function TestimonialCard({ img, name, role, quote, featured }) {
  return (
    <div style={{
      background: featured ? 'rgba(76,175,132,0.1)' : 'rgba(255,255,255,0.04)',
      border: `1px solid ${featured ? 'rgba(76,175,132,0.3)' : 'rgba(255,255,255,0.07)'}`,
      borderRadius: 20, padding: '28px 26px',
      backdropFilter: 'blur(12px)',
      display: 'flex', flexDirection: 'column', gap: 18,
    }}>
      <div style={{ display: 'flex', gap: 5 }}>
        {[1,2,3,4,5].map(i => <Star key={i} size={13} color="#fbbf24" fill="#fbbf24" />)}
      </div>
      <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, fontStyle: 'italic' }}>"{quote}"</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 'auto' }}>
        <img src={img} alt={name} style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.15)' }} />
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{name}</p>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', marginTop: 1 }}>{role}</p>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN LANDING PAGE
   ───────────────────────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [email, setEmail] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleStart = (e) => {
    e.preventDefault()
    navigate('/register')
  }

  return (
    <div style={{ background: '#080e09', color: '#fff', fontFamily: 'DM Sans, sans-serif', overflowX: 'hidden' }}>

      <NavBar scrolled={scrolled} />

      {/* ══════════════════════════════════════════════════════════════════════
          HERO — full-height, nature background, big headline
          ══════════════════════════════════════════════════════════════════════ */}
      <section style={{
        minHeight: '100vh', position: 'relative',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden',
      }}>
        {/* Background image */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url(${HERO_BG})`,
          backgroundSize: 'cover', backgroundPosition: 'center',
          filter: 'brightness(0.35)',
        }} />
        {/* Green overlay gradient */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(160deg, rgba(4,20,8,0.7) 0%, rgba(8,20,12,0.4) 50%, rgba(4,15,8,0.8) 100%)',
        }} />
        {/* Bottom fade */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 220, background: 'linear-gradient(to bottom, transparent, #080e09)' }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto', padding: '120px 32px 80px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>

          {/* Left: copy */}
          <div>

            <h1 style={{ fontSize: 'clamp(40px,5vw,68px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-2px', marginBottom: 24, color: '#fff' }}>
              Our AI simplifies<br />
              <em style={{ fontStyle: 'italic', color: 'rgba(255,255,255,0.8)', fontWeight: 700 }}>your financial</em> life
            </h1>

            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, maxWidth: 440, marginBottom: 36 }}>
              ExpenseIQ is your all-in-one financial home, powered by your own intelligent AI advisor. Just talk to it.
            </p>

            {/* Email input strip */}
            <form onSubmit={handleStart} style={{ display: 'flex', gap: 0, maxWidth: 420, marginBottom: 28, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 14, overflow: 'hidden', backdropFilter: 'blur(10px)' }}>
              <input
                type="email" placeholder="Enter your email…" value={email}
                onChange={e => setEmail(e.target.value)}
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', padding: '14px 18px', fontSize: 14, color: '#fff', fontFamily: 'DM Sans, sans-serif' }}
              />
              <button type="submit" style={{
                background: '#fff', color: '#0a0f0a', border: 'none', cursor: 'pointer',
                padding: '14px 22px', fontSize: 13, fontWeight: 700,
                display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'DM Sans, sans-serif',
              }}>
                Start free trial <ArrowRight size={14} />
              </button>
            </form>

            {/* Trust line */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex' }}>
                {[TESTIMONIAL_1, TESTIMONIAL_2, TESTIMONIAL_3].map((img, i) => (
                  <img key={i} src={img} alt="" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', border: '2px solid #080e09', marginLeft: i === 0 ? 0 : -8 }} />
                ))}
              </div>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
                <strong style={{ color: '#fff' }}>5,000+</strong> users managing finances smarter
              </span>
            </div>
          </div>

          {/* Right: portrait + floating elements */}
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
            
            {/* Floating dashboard mockup */}
            <div style={{
  position: 'absolute',
  left: -40,
  top: -160,
  animation: 'lp2-float 4s ease-in-out infinite',
  transform: 'scale(1.2)'
}}>
  <DashMockup />
</div>


            {/* Floating AI chat bubbles */}
            <div style={{
  position: 'absolute',
  top: -100,
  right: -10,
  display: 'flex',
  flexDirection: 'column',
  gap: 10
}}>
  <ChatBubble text="How much did I spend this week?" delay={0} />
  <ChatBubble text="You spent $320. Food is 45%." delay={200} />
  <ChatBubble text="You can save $120 by reducing dining out." delay={400} />
</div>

            
          </div>
        </div>

        {/* Scroll cue */}
        <div style={{ position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)', animation: 'lp2-bounce 2s ease-in-out infinite', color: 'rgba(255,255,255,0.3)' }}>
          <ChevronDown size={24} />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          TRUST STRIP
          ══════════════════════════════════════════════════════════════════════ */}
      <section style={{ padding: '36px 32px', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 48, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: 2 }}>Trusted by</span>
          {['5M+ Users', '$2B+ Tracked', '99.9% Uptime', '150+ Countries'].map(s => (
            <span key={s} style={{ fontSize: 15, fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '-0.3px' }}>{s}</span>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          AI TYPING SECTION — animated line
          ══════════════════════════════════════════════════════════════════════ */}
      <section style={{ padding: '100px 32px', textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(13,61,61,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p style={{ fontSize: 11, color: 'rgba(76,175,132,0.8)', fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 20 }}>AI Intelligence</p>
          <h2 style={{ fontSize: 'clamp(32px,4.5vw,58px)', fontWeight: 800, letterSpacing: '-1.5px', lineHeight: 1.1, marginBottom: 16, maxWidth: 700, margin: '0 auto 20px' }}>
            Your personal{' '}
            <em style={{ fontStyle: 'italic', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>AI advisor</em>
          </h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.45)', maxWidth: 440, margin: '0 auto 56px', lineHeight: 1.65 }}>
            Experience the power of artificial intelligence working for your financial well-being
          </p>

          {/* Animated typing demo */}
          <div style={{
            maxWidth: 680, margin: '0 auto',
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 20, padding: '28px 32px', textAlign: 'left',
            backdropFilter: 'blur(12px)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} />
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginLeft: 8, fontVariantNumeric: 'tabular-nums' }}>ExpenseIQ AI Terminal</span>
            </div>
            <p style={{ fontVariantNumeric: 'tabular-nums', fontSize: 15, color: 'rgba(255,255,255,0.4)', marginBottom: 10 }}>
              <span style={{ color: '#4caf84' }}>$</span> Ask your AI advisor…
            </p>
            <p style={{ fontVariantNumeric: 'tabular-nums', fontSize: 16, color: '#fff', minHeight: 28 }}>
              <AILine lines={[
                '"spent 500 on biryani yesterday"',
                '"how much did I spend on food this month?"',
                '"am I on track with my savings goal?"',
                '"scan this grocery receipt for me"',
                '"show me my spending breakdown"',
              ]} speed={45} />
            </p>
            <div style={{ marginTop: 20, padding: '14px 18px', background: 'rgba(76,175,132,0.08)', border: '1px solid rgba(76,175,132,0.15)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <Sparkles size={12} color="#4caf84" />
                <span style={{ fontSize: 11, color: '#4caf84', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>AI Response</span>
              </div>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', lineHeight: 1.6 }}>
                ✅ Logged: <strong style={{ color: '#fff' }}>Food · $500 · biryani</strong> — saved to your expenses. Your food spending this month is now <strong style={{ color: '#fbbf24' }}>$842</strong>, which is 28% of total expenses.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          FEATURE CARDS — 3 columns
          ══════════════════════════════════════════════════════════════════════ */}
      <section style={{ padding: '20px 32px 100px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          <FeatureCard
            icon={MessageSquare} iconColor="#4caf84" iconBg="rgba(76,175,132,0.15)"
            badge="Natural Language"
            title="Natural Language Queries"
            desc='Ask questions about your finances in plain English. "Spent 500 on biryani" — done. No forms, no dropdowns.'
          />
          <FeatureCard
            icon={BarChart3} iconColor="#7dd3fc" iconBg="rgba(125,211,252,0.12)"
            badge="Predictive AI"
            title="Predictive Analysis"
            desc="AI algorithms analyse patterns to forecast future expenses and income trends with remarkable accuracy."
          />
          <FeatureCard
            icon={Camera} iconColor="#f9a8d4" iconBg="rgba(249,168,212,0.12)"
            badge="Vision AI"
            title="Receipt Scanning"
            desc="Snap a photo of any bill or receipt. It extracts every item and saves it to your expenses instantly."
          />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          ANALYTICS SECTION — nature background
          ══════════════════════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', overflow: 'hidden', padding: '100px 32px' }}>
        {/* Background */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url(${ANALYTICS_BG})`,
          backgroundSize: 'cover', backgroundPosition: 'center',
          filter: 'brightness(0.2) saturate(0.8)',
        }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, #080e09 0%, transparent 20%, transparent 80%, #080e09 100%)' }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 16 }}>Analytics</p>
            <h2 style={{ fontSize: 'clamp(30px,4vw,52px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: 16 }}>
              Smarter cash flow<br />
              <em style={{ color: 'rgba(255,255,255,0.6)', fontStyle: 'italic' }}>insights at a glance</em>
            </h2>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.4)', maxWidth: 400, margin: '0 auto' }}>
              Keep your income and expenses in sync with real-time AI
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'center' }}>
            {/* Left: big dashboard mockup */}
            <div style={{ animation: 'lp2-float 5s ease-in-out infinite' }}>
              <DashMockup />
            </div>

            {/* Right: feature list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              {[
                { icon: TrendingUp, color: '#4caf84', title: 'Income tracking', desc: 'Every salary, freelance payout, and passive income stream — tracked automatically in real time.' },
                { icon: TrendingDown, color: '#f87171', title: 'Expense intelligence', desc: 'AI categorises every transaction and spots unusual spending before it becomes a problem.' },
                { icon: Zap, color: '#fbbf24', title: 'Instant insights', desc: 'No waiting. Open the app and your financial health is right there — clear, accurate, actionable.' },
              ].map(f => (
                <div key={f.title} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: `${f.color}18`, border: `1px solid ${f.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <f.icon size={20} color={f.color} strokeWidth={1.6} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 6 }}>{f.title}</h3>
                    <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', lineHeight: 1.65 }}>{f.desc}</p>
                  </div>
                </div>
              ))}
              <Link to="/register" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: '#fff', color: '#0a0f0a',
                textDecoration: 'none', padding: '13px 24px', borderRadius: 12,
                fontSize: 14, fontWeight: 700, marginTop: 8, width: 'fit-content',
                transition: 'transform 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                Start tracking free <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          AI WOMAN SECTION — "What people say"
          ══════════════════════════════════════════════════════════════════════ */}
      <section style={{ padding: '100px 32px', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(13,40,20,0.4) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: 80, alignItems: 'center', marginBottom: 80 }}>
            {/* Portrait */}
            <div style={{ position: 'relative' }}>
              <div style={{ borderRadius: 28, overflow: 'hidden', height: 500, border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 40px 100px rgba(0,0,0,0.5)' }}>
                <img src={AI_WOMAN} alt="ExpenseIQ user" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              {/* Floating stat */}
              <div style={{ position: 'absolute', top: 30, right: -30, background: 'rgba(12,20,14,0.92)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: '16px 20px', animation: 'lp2-float 4s ease-in-out infinite' }}>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 4 }}>Monthly savings</p>
                <p style={{ fontSize: 26, fontWeight: 800, color: '#4caf84', fontVariantNumeric: 'tabular-nums', letterSpacing: '-1px' }}>+$1,240</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                  <TrendingUp size={12} color="#4caf84" />
                  <span style={{ fontSize: 11, color: '#4caf84' }}>+18% vs last month</span>
                </div>
              </div>
              {/* Floating AI bubble */}
              <div style={{ position: 'absolute', bottom: 30, left: -20, animation: 'lp2-float 5s ease-in-out infinite 1s' }}>
                <ChatBubble text="You've saved 48% more than last month. Excellent discipline!" />
              </div>
            </div>

            {/* Copy */}
            <div>
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 20 }}>Hear real voice</p>
              <h2 style={{ fontSize: 'clamp(30px,4vw,52px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: 16, lineHeight: 1.1 }}>
                What people say<br />
                <em style={{ fontStyle: 'italic', color: 'rgba(255,255,255,0.6)' }}>about ExpenseIQ</em>
              </h2>
              <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.4)', maxWidth: 380, lineHeight: 1.65, marginBottom: 32 }}>
                See why thousands of users trust ExpenseIQ to guide their financial decisions with precision and clarity.
              </p>
              <div style={{ display: 'flex', gap: 20 }}>
                {[['5M+','Active users'],['$2B+','Money tracked'],['98%','Satisfaction']].map(([v,l]) => (
                  <div key={l}>
                    <p style={{ fontSize: 26, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>{v}</p>
                    <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Testimonial cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            <TestimonialCard
              img={TESTIMONIAL_1} name="Samantha K." role="Investor"
              quote="Thanks to ExpenseIQ, I feel in control of my financial future. Highly recommended for anyone serious about smart investing."
              featured
            />
            <TestimonialCard
              img={TESTIMONIAL_2} name="Jessica L." role="Small Business Owner"
              quote="ExpenseIQ has completely transformed the way I manage my finances. Its insights are incredibly accurate and easy to follow."
              featured
            />
            <TestimonialCard
              img={TESTIMONIAL_3} name="David M." role="Software Engineer"
              quote="I never thought managing money could be this simple. The AI understands exactly what I need and gives confident, clear answers."
            />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          CTA — nature footer backdrop
          ══════════════════════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', overflow: 'hidden', padding: '120px 32px', textAlign: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${FOOTER_BG})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.22)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, #080e09 0%, transparent 30%, transparent 70%, #080e09 100%)' }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 700, margin: '0 auto' }}>
          <p style={{ fontSize: 11, color: '#4caf84', fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 24 }}>Dashboard</p>
          <h2 style={{ fontSize: 'clamp(36px,5vw,64px)', fontWeight: 800, letterSpacing: '-1.5px', lineHeight: 1.08, marginBottom: 20 }}>
            Due diligence,<br />
            <em style={{ fontStyle: 'italic', color: 'rgba(255,255,255,0.6)' }}>done by AI</em>
          </h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.45)', maxWidth: 420, margin: '0 auto 48px', lineHeight: 1.65 }}>
            Start managing your finances smarter today. Free forever, no credit card needed.
          </p>

          <form onSubmit={handleStart} style={{ display: 'flex', gap: 0, maxWidth: 440, margin: '0 auto 24px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 14, overflow: 'hidden', backdropFilter: 'blur(10px)' }}>
            <input type="email" placeholder="Sign up with your email" value={email} onChange={e => setEmail(e.target.value)}
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', padding: '14px 18px', fontSize: 14, color: '#fff', fontFamily: 'DM Sans, sans-serif' }} />
            <button type="submit" style={{ background: '#4caf84', color: '#fff', border: 'none', cursor: 'pointer', padding: '14px 22px', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'DM Sans, sans-serif' }}>
              Sign up free <ArrowRight size={14} />
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, flexWrap: 'wrap' }}>
            {['No credit card', 'Free forever', 'Cancel anytime'].map(t => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Check size={13} color="#4caf84" />
                <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          FOOTER
          ══════════════════════════════════════════════════════════════════════ */}
      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '40px 32px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.08)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: 14, fontWeight: 800 }}>)(</span>
            </div>
            <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, fontWeight: 600 }}>ExpenseIQ</span>
          </div>
          <div style={{ display: 'flex', gap: 28 }}>
            {['Features', 'Privacy', 'Terms', 'Contact'].map(l => (
              <a key={l} href="#" style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = '#fff'}
                onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.35)'}>
                {l}
              </a>
            ))}
          </div>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)' }}>© 2026 ExpenseIQ. All rights reserved.</span>
        </div>
      </footer>

      {/* Global animations */}
      <style>{`
        @keyframes lp2-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes lp2-bounce {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50% { transform: translateX(-50%) translateY(8px); }
        }
        @keyframes lp2-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes lp2-floatIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 900px) {
          .lp2-hero-grid { grid-template-columns: 1fr !important; }
          .lp2-features-grid { grid-template-columns: 1fr !important; }
          .lp2-testimonials-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
