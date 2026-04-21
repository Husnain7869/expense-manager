import React, { useState, useRef, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import {
  LayoutDashboard, ArrowLeftRight, CreditCard, TrendingUp,
  BarChart3, Settings, Bell, LogOut, User,
  Menu, X, ChevronRight,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import AIAssistant from './components/ai/AIAssistant'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ExpensesPage from './pages/ExpensesPage'
import IncomePage from './pages/IncomePage'
import TransactionsPage from './pages/TransactionsPage'
import ReportsPage from './pages/ReportsPage'
import SettingsPage from './pages/SettingsPage'

const NAV_MAIN = [
  { to: '/app',              label: 'Dashboard',    icon: LayoutDashboard, end: true },
  { to: '/app/transactions', label: 'Transactions', icon: ArrowLeftRight             },
  { to: '/app/expenses',     label: 'Expenses',     icon: CreditCard                 },
  { to: '/app/income',       label: 'Income',       icon: TrendingUp                 },
  { to: '/app/reports',      label: 'Reports',      icon: BarChart3                  },
]

const PAGE_TITLES = {
  '/app':              'Dashboard',
  '/app/transactions': 'Transactions',
  '/app/expenses':     'Expenses',
  '/app/income':       'Income',
  '/app/reports':      'Reports',
  '/app/settings':     'Settings',
}

function AvatarMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const handleLogout = () => {
    setOpen(false); logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  const initial = (user?.full_name || user?.username || 'U')[0].toUpperCase()
  const name    = user?.full_name || user?.username || 'User'
  const email   = user?.email || ''

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)} className="app-avatar" title="Account menu">
        {initial}
      </button>
      {open && (
        <div style={{
          position:'absolute', top:'calc(100% + 8px)', right:0,
          background:'#fff', border:'1px solid #e8e8e2', borderRadius:14,
          boxShadow:'0 8px 32px rgba(0,0,0,0.12)', minWidth:200, zIndex:200,
          padding:'6px 0', animation:'fi-slideup 0.15s ease',
        }}>
          <div style={{ padding:'10px 16px 8px', borderBottom:'1px solid #f0f0eb' }}>
            <div style={{ fontSize:13, fontWeight:700, color:'#0f1f1a' }}>{name}</div>
            {email && <div style={{ fontSize:11, color:'#8aaa96', marginTop:1 }}>{email}</div>}
          </div>
          <div style={{ padding:'4px 0' }}>
            <button onClick={() => { setOpen(false); navigate('/app/settings') }}
              style={{ width:'100%', display:'flex', alignItems:'center', gap:10, padding:'9px 16px', background:'none', border:'none', cursor:'pointer', fontSize:13, color:'#1a2828', textAlign:'left' }}
              onMouseEnter={e=>e.currentTarget.style.background='#f5f5f0'}
              onMouseLeave={e=>e.currentTarget.style.background='none'}>
              <User size={14} color="#7a9a8e" /> Profile & Settings
            </button>
            <button onClick={handleLogout}
              style={{ width:'100%', display:'flex', alignItems:'center', gap:10, padding:'9px 16px', background:'none', border:'none', cursor:'pointer', fontSize:13, color:'#b03030', textAlign:'left' }}
              onMouseEnter={e=>e.currentTarget.style.background='#fff5f5'}
              onMouseLeave={e=>e.currentTarget.style.background='none'}>
              <LogOut size={14} color="#b03030" /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const initial = (user?.full_name || user?.username || 'U')[0].toUpperCase()

  return (
    <>
      {open && <div className="app-sidebar-overlay" onClick={onClose} />}
      <aside className={`app-sidebar ${open ? 'open' : ''}`}>
        <div className="app-sidebar-logo">
          <div className="app-sidebar-logo-icon">
            <span style={{ color:'#fff', fontSize:16, fontWeight:800 }}>)(</span>
          </div>
          <span className="app-sidebar-logo-text">ExpenseIQ</span>
          <button onClick={onClose} style={{ marginLeft:'auto', background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.4)', display:'flex', padding:4, borderRadius:6 }}>
            <X size={16} />
          </button>
        </div>

        <nav className="app-sidebar-nav">
          <span className="app-sidebar-section-label">Main</span>
          {NAV_MAIN.map(n => (
            <NavLink key={n.to} to={n.to} end={n.end} onClick={onClose}
              className={({ isActive }) => `app-sidebar-link ${isActive ? 'active' : ''}`}>
              <n.icon size={16} />
              {n.label}
            </NavLink>
          ))}
          <span className="app-sidebar-section-label" style={{ marginTop:8 }}>General</span>
          <button className="app-sidebar-link" onClick={() => { navigate('/app/settings'); onClose() }}>
            <Settings size={16} /> Settings
          </button>
        </nav>

        <div className="app-sidebar-bottom">
          <div className="app-sidebar-user" onClick={() => { navigate('/app/settings'); onClose() }}>
            <div className="app-sidebar-avatar">{initial}</div>
            <div className="app-sidebar-user-info">
              <div className="app-sidebar-user-name">{user?.full_name || user?.username}</div>
              <div className="app-sidebar-user-email">{user?.email}</div>
            </div>
            <ChevronRight size={13} color="rgba(255,255,255,0.25)" />
          </div>
        </div>
      </aside>
    </>
  )
}

function AppShell() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pageTitle = PAGE_TITLES[pathname] || 'ExpenseIQ'

  useEffect(() => { setSidebarOpen(false) }, [pathname])

  return (
    <div className="app-root">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-content">
        <header className="app-topbar">
          <div className="app-topbar-left">
            <button className="app-hamburger" onClick={() => setSidebarOpen(o => !o)} aria-label="Menu">
              <Menu size={18} />
            </button>
            <span className="app-topbar-title">{pageTitle}</span>
          </div>
          <div className="app-topbar-right">
            <button className="app-icon-btn" title="Settings" onClick={() => navigate('/app/settings')}>
              <Settings size={18} />
            </button>
            <button className="app-icon-btn" style={{ position:'relative' }} title="Notifications">
              <Bell size={18} />
              <span className="app-bell-dot" />
            </button>
            <AvatarMenu />
          </div>
        </header>
        <main className="app-main">
          <Routes>
            <Route index               element={<DashboardPage />} />
            <Route path="expenses"     element={<ExpensesPage />} />
            <Route path="income"       element={<IncomePage />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route path="reports"      element={<ReportsPage />} />
            <Route path="settings"     element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function GuestRoute({ children }) {
  const { user } = useAuth()
  return !user ? children : <Navigate to="/app" replace />
}

function LandingRoute() {
  const { user } = useAuth()
  return user ? <Navigate to="/app" replace /> : <LandingPage />
}

function AIGate() {
  const { user } = useAuth()
  return user ? <AIAssistant /> : null
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right"
            toastOptions={{ style:{ borderRadius:'12px', fontFamily:'DM Sans, sans-serif', fontSize:'14px' } }} />
          <Routes>
            <Route path="/"        element={<LandingRoute />} />
            <Route path="/login"   element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="/register"element={<GuestRoute><RegisterPage /></GuestRoute>} />
            <Route path="/app/*"   element={<ProtectedRoute><AppShell /></ProtectedRoute>} />
            <Route path="*"        element={<Navigate to="/" replace />} />
          </Routes>
          <AIGate />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
