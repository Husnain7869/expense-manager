import React, { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ open, onClose, title, children, width = 480 }) {
  useEffect(() => {
    if (!open) return
    const h = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fi-modal-overlay" onClick={onClose}>
      <div className="fi-modal-panel" style={{ maxWidth: width }} onClick={e => e.stopPropagation()}>
        <div className="fi-modal-header">
          <h3 className="fi-modal-title">{title}</h3>
          <button className="fi-modal-close" onClick={onClose}><X size={14} /></button>
        </div>
        <div className="fi-modal-body">{children}</div>
      </div>
    </div>
  )
}
