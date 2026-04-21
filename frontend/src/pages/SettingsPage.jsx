/**
 * SettingsPage.jsx
 * Matches the fi-* design system (DM Sans, #f5f5f0, #0d3d3d, #fdfdf8 cards)
 * All preferences stored in localStorage — no backend changes needed.
 */
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User, Mail, LogOut, Moon, Sun, DollarSign, Bell, BellOff,
  Sparkles, Brain, Download, Trash2, ChevronRight, CheckCircle,
  Shield, RefreshCw, AlertTriangle,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import api from '../utils/api'

// ── Persisted preferences helper ──────────────────────────────────────────
const PREF_KEY = 'expenseiq_prefs'
const DEFAULT_PREFS = {
  currency:         'USD',
  budgetAlerts:     true,
  weeklySummary:    false,
  monthlyReport:    true,
  
}
function loadPrefs()       { try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREF_KEY)) } } catch { return DEFAULT_PREFS } }
function savePrefs(prefs)  { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)) }

// ── Sub-components ─────────────────────────────────────────────────────────

function Section({ title, subtitle, children }) {
  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f1f1a' }}>{title}</h2>
        {subtitle && <p style={{ fontSize: 12, color: '#8aaa96', marginTop: 3 }}>{subtitle}</p>}
      </div>
      <div className="fi-card" style={{ padding: 0, overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  )
}

function Row({ icon: Icon, iconColor = '#0d3d3d', iconBg = '#e8f5e9', label, sublabel, children, danger, border = true }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 20px',
      borderBottom: border ? '1px solid #f0f0eb' : 'none',
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, flexShrink: 0,
        background: danger ? '#fde8e8' : iconBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={16} color={danger ? '#b03030' : iconColor} strokeWidth={1.8} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: danger ? '#b03030' : '#0f1f1a' }}>{label}</p>
        {sublabel && <p style={{ fontSize: 11, color: '#8aaa96', marginTop: 1 }}>{sublabel}</p>}
      </div>
      {children}
    </div>
  )
}

// Toggle switch
function Toggle({ on, onChange }) {
  return (
    <button onClick={() => onChange(!on)} style={{
      width: 44, height: 24, borderRadius: 999, border: 'none', cursor: 'pointer',
      background: on ? '#0d3d3d' : '#d4dbd8',
      position: 'relative', flexShrink: 0, transition: 'background 0.2s',
    }}>
      <span style={{
        position: 'absolute', top: 3, left: on ? 23 : 3,
        width: 18, height: 18, borderRadius: '50%', background: '#fff',
        transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
      }} />
    </button>
  )
}

// Select dropdown
function Select({ value, onChange, options }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="fi-input" style={{ width: 'auto', minWidth: 110, padding: '6px 10px', fontSize: 12 }}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}

// Confirm modal
function ConfirmModal({ open, title, message, confirmLabel, danger, onConfirm, onCancel }) {
  if (!open) return null
  return (
    <div className="fi-modal-overlay" onClick={onCancel}>
      <div className="fi-modal-panel" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
        <div className="fi-modal-header">
          <h3 className="fi-modal-title">{title}</h3>
        </div>
        <div className="fi-modal-body">
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 20 }}>
            <AlertTriangle size={18} color="#f59e0b" style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: 13, color: '#5a6a60', lineHeight: 1.6 }}>{message}</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              className={danger ? 'fi-btn-danger' : 'fi-btn-primary'}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={onConfirm}
            >{confirmLabel}</button>
            <button className="fi-btn-secondary" onClick={onCancel}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const { user, logout } = useAuth()
  const { dark, toggle: toggleDark } = useTheme()
  const navigate = useNavigate()

  const [prefs, setPrefs]           = useState(loadPrefs)
  const [saved, setSaved]           = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [exporting, setExporting]   = useState(false)

  // Persist whenever prefs change
  useEffect(() => { savePrefs(prefs) }, [prefs])

  const setPref = (key, val) => setPrefs(p => ({ ...p, [key]: val }))

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      // Export expenses CSV
      const res = await api.get('/expenses/export/csv', { responseType: 'blob' })
      const url = URL.createObjectURL(res.data)
      Object.assign(document.createElement('a'), { href: url, download: 'expenseiq-expenses.csv' }).click()
      URL.revokeObjectURL(url)
      toast.success('Expenses exported as CSV')
    } catch {
      toast.error('Export failed — make sure the backend is running')
    } finally { setExporting(false) }
  }

  const handleReset = () => {
    setPrefs(DEFAULT_PREFS)
    savePrefs(DEFAULT_PREFS)
    setConfirmReset(false)
    toast.success('Preferences reset to defaults')
  }

  const CURRENCIES = [
    { value: 'USD', label: '$ USD' },
    { value: 'EUR', label: '€ EUR' },
    { value: 'GBP', label: '£ GBP' },
    { value: 'PKR', label: '₨ PKR' },
    { value: 'INR', label: '₹ INR' },
    { value: 'AED', label: 'د.إ AED' },
  ]

  return (
    <div className="fi-page fi-page-anim" style={{ maxWidth: 720 }}>
      {/* Header */}
      <div className="fi-page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="fi-page-title">Settings</h1>
          <p className="fi-page-sub">Manage your account, preferences, and app behaviour</p>
        </div>
      </div>

      {/* ── Account ── */}
      <Section title="Account" subtitle="Your profile and session">
        <Row icon={User} iconBg="#e8f5e9" iconColor="#2e7d32"
          label={user?.full_name || user?.username || 'User'}
          sublabel="Display name">
          <span style={{ fontSize: 11, color: '#8aaa96', background: '#f0f0eb', padding: '3px 9px', borderRadius: 999 }}>
            @{user?.username}
          </span>
        </Row>

        <Row icon={Mail} iconBg="#e3f2fd" iconColor="#1565c0"
          label={user?.email || 'No email set'}
          sublabel="Account email">
        </Row>

        <Row icon={Shield} iconBg="#ede7f6" iconColor="#6a1b9a"
          label="Password"
          sublabel="Change your login password" border={false}>
          <button className="fi-btn-secondary" style={{ fontSize: 12, padding: '6px 14px' }}
            onClick={() => toast('Password change coming soon', { icon: '🔒' })}>
            Change
          </button>
        </Row>
      </Section>

      {/* ── Preferences ── */}
      <Section title="Preferences" subtitle="Personalise how the app looks and works">
        <Row icon={dark ? Moon : Sun}
          iconBg={dark ? '#1e293b' : '#fffde7'} iconColor={dark ? '#94a3b8' : '#f59e0b'}
          label="Dark mode"
          sublabel={dark ? 'Currently using dark theme' : 'Currently using light theme'}>
          <Toggle on={dark} onChange={toggleDark} />
        </Row>

        <Row icon={DollarSign} iconBg="#e8f5e9" iconColor="#2e7d32"
          label="Currency"
          sublabel="Used across all amounts and exports" border={false}>
          <Select
            value={prefs.currency}
            onChange={v => setPref('currency', v)}
            options={CURRENCIES}
          />
        </Row>
      </Section>

      {/* ── Notifications ── */}
      <Section title="Notifications" subtitle="Control which alerts you receive">
        <Row icon={Bell} iconBg="#fff3e0" iconColor="#f97316"
          label="Budget alerts"
          sublabel="Notify when spending approaches your budget">
          <Toggle on={prefs.budgetAlerts} onChange={v => setPref('budgetAlerts', v)} />
        </Row>

        <Row icon={Bell} iconBg="#e8f0fe" iconColor="#4a6ef5"
          label="Weekly summary"
          sublabel="Get a weekly digest of your spending">
          <Toggle on={prefs.weeklySummary} onChange={v => setPref('weeklySummary', v)} />
        </Row>

        <Row icon={Bell} iconBg="#e8f5e9" iconColor="#2e7d32"
          label="Monthly report"
          sublabel="Receive a monthly financial report" border={false}>
          <Toggle on={prefs.monthlyReport} onChange={v => setPref('monthlyReport', v)} />
        </Row>
      </Section>

      
      {/* ── Data ── */}
      <Section title="Data" subtitle="Export your data or reset preferences">
        <Row icon={Download} iconBg="#e3f2fd" iconColor="#1565c0"
          label="Export expenses"
          sublabel="Download all your expenses as a CSV file">
          <button className="fi-btn-secondary" style={{ fontSize: 12, padding: '6px 14px', gap: 5 }}
            onClick={handleExport} disabled={exporting}>
            {exporting
              ? <><RefreshCw size={12} style={{ animation:'fi-spin 0.7s linear infinite' }}/> Exporting…</>
              : <><Download size={12}/> Export CSV</>
            }
          </button>
        </Row>

        <Row icon={RefreshCw} iconBg="#fff3e0" iconColor="#f97316"
          label="Reset preferences"
          sublabel="Restore all settings to their defaults" border={false}>
          <button className="fi-btn-secondary" style={{ fontSize: 12, padding: '6px 14px' }}
            onClick={() => setConfirmReset(true)}>
            Reset
          </button>
        </Row>
      </Section>

      {/* ── Danger zone ── */}
      <Section title="Session" subtitle="Manage your current session">
        <Row icon={LogOut} danger
          label="Log out"
          sublabel="Sign out of your ExpenseIQ account" border={false}>
          <button
            onClick={handleLogout}
            className="fi-btn-danger"
            style={{ fontSize: 12, padding: '7px 16px' }}>
            Log out
          </button>
        </Row>
      </Section>

      {/* Saved indicator */}
      {saved && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '12px 16px', background: '#d4f5e6', borderRadius: 12,
          fontSize: 13, color: '#1a7a52', fontWeight: 500,
        }}>
          <CheckCircle size={15} color="#1a7a52" /> Settings saved automatically
        </div>
      )}

      {/* Reset confirm modal */}
      <ConfirmModal
        open={confirmReset}
        title="Reset preferences"
        message="This will restore all notification, AI, and currency settings to their defaults. Your account and transaction data will not be affected."
        confirmLabel="Reset preferences"
        danger
        onConfirm={handleReset}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  )
}
