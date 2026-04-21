/**
 * categoryIcons.jsx
 * Renders a colored icon box matching the reference UI screenshot.
 * Each category gets a pastel background + matching lucide icon.
 */
import React from 'react'
import {
  Utensils, Car, Zap, ShoppingCart, Heart, Music,
  BookOpen, Plane, Home, Package,
  Briefcase, Laptop, Building2, TrendingUp, Landmark, Gift, Coins
} from 'lucide-react'

const EXPENSE_MAP = {
  Food:          { icon: Utensils,     bg: '#fff3e0', color: '#f97316' },
  Transport:     { icon: Car,          bg: '#e8f0fe', color: '#4a6ef5' },
  Bills:         { icon: Zap,          bg: '#fffde7', color: '#f5c842' },
  Shopping:      { icon: ShoppingCart, bg: '#fce4ec', color: '#e91e8c' },
  Health:        { icon: Heart,        bg: '#fce4ec', color: '#ef5350' },
  Entertainment: { icon: Music,        bg: '#ede7f6', color: '#9c4ef5' },
  Education:     { icon: BookOpen,     bg: '#e0f7fa', color: '#00b4d8' },
  Travel:        { icon: Plane,        bg: '#e3f2fd', color: '#2196f3' },
  Housing:       { icon: Home,         bg: '#e8eaf6', color: '#5c6bc0' },
  Other:         { icon: Package,      bg: '#f5f5f5', color: '#9e9e9e' },
}

const INCOME_MAP = {
  Salary:     { icon: Briefcase,  bg: '#e8f5e9', color: '#2e7d32' },
  Freelance:  { icon: Briefcase,  bg: '#e8f5e9', color: '#388e3c' },
  Business:   { icon: Building2,  bg: '#e3f2fd', color: '#1565c0' },
  Investment: { icon: TrendingUp, bg: '#e0f7fa', color: '#00838f' },
  Rental:     { icon: Landmark,   bg: '#ede7f6', color: '#6a1b9a' },
  Gift:       { icon: Gift,       bg: '#fce4ec', color: '#c2185b' },
  Other:      { icon: Coins,      bg: '#f5f5f5', color: '#757575' },
}

export function CategoryIcon({ category, size = 15 }) {
  const cfg = EXPENSE_MAP[category] || INCOME_MAP[category] || { icon: Package, bg: '#f5f5f5', color: '#9e9e9e' }
  const Icon = cfg.icon
  return (
    <div style={{
      width: 36, height: 36, borderRadius: 10,
      background: cfg.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      <Icon size={size} color={cfg.color} strokeWidth={1.8} />
    </div>
  )
}

export function SourceIcon({ source, size = 15 }) {
  const cfg = INCOME_MAP[source] || { icon: Coins, bg: '#f5f5f5', color: '#757575' }
  const Icon = cfg.icon
  return (
    <div style={{
      width: 36, height: 36, borderRadius: 10,
      background: cfg.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      <Icon size={size} color={cfg.color} strokeWidth={1.8} />
    </div>
  )
}

// For the transactions merged view
export function TxIcon({ type, label, size = 15 }) {
  return type === 'income'
    ? <SourceIcon source={label} size={size} />
    : <CategoryIcon category={label} size={size} />
}
