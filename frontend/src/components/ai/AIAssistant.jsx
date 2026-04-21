/**
 * AIAssistant.jsx — Enhanced with receipt image scanning
 * Three tabs: ⚡ Log (text) | 📷 Receipt scan | 💬 Ask AI
 */
import React, { useState, useRef, useEffect } from 'react'
import {
  X, Send, Sparkles, Loader2, TrendingDown, TrendingUp,
  Camera, Upload, CheckCircle, Image,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api'

const LOG_CHIPS  = ['spent 500 on biryani', 'paid 1200 for electricity', 'received 45000 salary', 'bought groceries for 800']
const CHAT_CHIPS = ['How much did I spend?', 'Where is money going?', 'Am I overspending?', 'Spending summary']

function formatAmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n ?? 0)
}

// ── Chat bubble ─────────────────────────────────────────────────────────────
function Bubble({ msg }) {
  const isUser = msg.role === 'user'
  if (msg.role === 'system') return (
    <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
      <span style={{ fontSize: 11, color: '#8aaa96', background: '#f0f0eb', borderRadius: 999, padding: '3px 10px' }}>
        {msg.content}
      </span>
    </div>
  )
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
      {!isUser && (
        <div style={{
          width: 26, height: 26, borderRadius: 8, background: '#0d3d3d',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, marginRight: 7, marginTop: 2,
        }}>
          <Sparkles size={12} color="#4caf84" />
        </div>
      )}
      <div style={{
        maxWidth: '82%', borderRadius: 14, padding: '9px 13px',
        fontSize: 13, lineHeight: 1.5,
        ...(isUser
          ? { background: '#0d3d3d', color: '#fff', borderBottomRightRadius: 3 }
          : { background: '#fdfdf8', color: '#1a2828', border: '1px solid #e8e8e2', borderBottomLeftRadius: 3, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }),
      }}>
        {msg.saved
          ? <SavedCard saved={msg.saved} />
          : msg.pending
            ? <div style={{ display: 'flex', gap: 4, padding: '2px 0' }}>
                {[0, 1, 2].map(i => <span key={i} className="tdot" style={{ animationDelay: `${i * 0.2}s` }} />)}
              </div>
            : msg.content}
      </div>
    </div>
  )
}

// ── Saved single transaction card ───────────────────────────────────────────
function SavedCard({ saved }) {
  const isExp = saved.type === 'expense'
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4, opacity: 0.7, fontSize: 11 }}>
        {isExp ? <TrendingDown size={11} /> : <TrendingUp size={11} />}
        <span style={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>{saved.type} saved</span>
      </div>
      <div style={{ fontSize: 17, fontWeight: 700, fontFamily: 'DM Mono, monospace' }}>{formatAmt(saved.amount)}</div>
      <div style={{ fontSize: 11, marginTop: 2, opacity: 0.75 }}>{saved.category || saved.source} · {saved.description}</div>
      <div style={{ fontSize: 10, marginTop: 1, opacity: 0.5 }}>{saved.date}</div>
    </div>
  )
}

// ── Receipt result bubble ───────────────────────────────────────────────────
function ReceiptResultCard({ result }) {
  const colMap = { high: ['#d4f5e6','#1a7a52'], medium: ['#fff8e1','#c27c00'], low: ['#fde8e8','#b03030'] }
  const [bg, fg] = colMap[result.confidence] || ['#f0f0eb','#5a6a60']
  return (
    <div style={{ fontSize: 13 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div>
          <div style={{ fontWeight: 700, color: '#0f1f1a' }}>{result.merchant}</div>
          <div style={{ fontSize: 11, color: '#7a9a8e', marginTop: 1 }}>{result.date}</div>
        </div>
        <span style={{ fontSize: 10, fontWeight: 600, background: bg, color: fg, padding: '3px 8px', borderRadius: 999 }}>
          {result.confidence} confidence
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {result.saved.map((txn, i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: 'rgba(255,255,255,0.65)', borderRadius: 8, padding: '7px 10px',
            border: '1px solid rgba(255,255,255,0.9)',
          }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#1a2828' }}>{txn.description}</div>
              <div style={{ fontSize: 10, color: '#7a9a8e', marginTop: 1 }}>{txn.category || txn.source}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'DM Mono, monospace', color: '#b03030' }}>
                {formatAmt(txn.amount)}
              </span>
              <CheckCircle size={13} color="#1a7a52" />
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, paddingTop: 8, borderTop: '1px solid rgba(0,0,0,0.07)' }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#1a2828' }}>Total saved</span>
        <span style={{ fontSize: 15, fontWeight: 700, fontFamily: 'DM Mono, monospace', color: '#0d3d3d' }}>
          {formatAmt(result.total)}
        </span>
      </div>
      {result.notes && <p style={{ marginTop: 7, fontSize: 11, color: '#7a9a8e', fontStyle: 'italic' }}>{result.notes}</p>}
    </div>
  )
}

// ── Receipt scanner panel ───────────────────────────────────────────────────
function ReceiptScanner({ onResult }) {
  const [image,    setImage]    = useState(null)
  const [scanning, setScanning] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef(null)

  const processFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) { toast.error('Upload an image file (JPEG, PNG, WEBP)'); return }
    if (file.size > 10 * 1024 * 1024)   { toast.error('Image must be under 10 MB'); return }
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target.result
      setImage({ dataUrl, base64: dataUrl.split(',')[1], mimeType: file.type, name: file.name })
    }
    reader.readAsDataURL(file)
  }

  const handleScan = async () => {
    if (!image) return
    setScanning(true)
    try {
      const { data } = await api.post('/ai/parse-receipt', { image_base64: image.base64, media_type: image.mimeType })
      onResult(data)
      setImage(null)
      toast.success(`✅ ${data.saved.length} transaction${data.saved.length !== 1 ? 's' : ''} saved!`)
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Scanning failed — try a clearer image')
    } finally { setScanning(false) }
  }

  return (
    <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
      <p style={{ fontSize: 12, color: '#7a9a8e', lineHeight: 1.55 }}>
        Upload a photo of any receipt or bill — AI extracts all items and saves them to your expenses automatically.
      </p>

      {!image ? (
        /* Drop zone */
        <div
          onClick={() => fileRef.current?.click()}
          onDrop={e => { e.preventDefault(); setDragOver(false); processFile(e.dataTransfer.files[0]) }}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          style={{
            flex: 1, minHeight: 160,
            border: `2px dashed ${dragOver ? '#0d3d3d' : '#c8d4ce'}`,
            borderRadius: 14, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 10,
            cursor: 'pointer', background: dragOver ? 'rgba(13,61,61,0.04)' : '#f8f8f4',
            transition: 'all 0.15s',
          }}
        >
          <div style={{ width: 52, height: 52, borderRadius: 14, background: '#e8f5e9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Camera size={24} color="#2e7d32" strokeWidth={1.6} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#1a2828' }}>Drop receipt here</p>
            <p style={{ fontSize: 11, color: '#8aaa96', marginTop: 3 }}>or click to browse · JPEG, PNG, WEBP · max 10 MB</p>
          </div>
          <button style={{
            padding: '7px 18px', borderRadius: 999, background: '#0d3d3d', color: '#fff',
            border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <Upload size={13} /> Choose image
          </button>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
            onChange={e => processFile(e.target.files[0])} />
        </div>
      ) : (
        /* Preview + scan button */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
          <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: '#111', maxHeight: 200 }}>
            <img src={image.dataUrl} alt="Receipt" style={{ width: '100%', maxHeight: 200, objectFit: 'contain', display: 'block' }} />
            <button onClick={() => setImage(null)} style={{
              position: 'absolute', top: 8, right: 8, width: 28, height: 28,
              borderRadius: 999, background: 'rgba(0,0,0,0.55)', border: 'none',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <X size={14} color="#fff" />
            </button>
          </div>
          <div style={{ fontSize: 11, color: '#7a9a8e', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Image size={11} /> {image.name}
          </div>
          <button onClick={handleScan} disabled={scanning} style={{
            width: '100%', padding: '12px 0',
            background: scanning ? '#5a8a7a' : '#0d3d3d', color: '#fff',
            border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 600,
            cursor: scanning ? 'default' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'background 0.15s', fontFamily: 'DM Sans, sans-serif',
          }}>
            {scanning
              ? <><Loader2 size={15} style={{ animation: 'fi-spin 0.7s linear infinite' }} /> Scanning receipt…</>
              : <><Sparkles size={15} /> Scan &amp; Save transactions</>
            }
          </button>
          {scanning && <p style={{ fontSize: 11, color: '#7a9a8e', textAlign: 'center' }}>GPT-4o Vision is reading your receipt…</p>}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 3, borderTop: '1px solid #e8e8e2', paddingTop: 10 }}>
        {['-> Good lighting gives better results', '-> All items saved directly to your expenses'].map(tip => (
          <p key={tip} style={{ fontSize: 11, color: '#8aaa96' }}>{tip}</p>
        ))}
      </div>
    </div>
  )
}

// ── Main component ──────────────────────────────────────────────────────────
export default function AIAssistant() {
  const [open,     setOpen]    = useState(false)
  const [tab,      setTab]     = useState('log')
  const [input,    setInput]   = useState('')
  const [loading,  setLoading] = useState(false)
  const [logMsgs,  setLogMsgs] = useState([{ role: 'assistant', content: "Hi! Type what you spent or earned in plain English — I'll save it.\n\nOr switch to 📷 Receipt to scan a bill." }])
  const [chatMsgs, setChatMsgs]= useState([{ role: 'assistant', content: 'Ask me anything about your finances.' }])

  const msgs    = tab === 'log' ? logMsgs    : chatMsgs
  const setMsgs = tab === 'log' ? setLogMsgs : setChatMsgs
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [logMsgs, chatMsgs, open])
  useEffect(() => { if (open && tab !== 'receipt') setTimeout(() => inputRef.current?.focus(), 120) }, [open, tab])

  const send = async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setInput(''); setLoading(true)
    setMsgs(m => [...m, { role: 'user', content: msg }, { role: 'assistant', content: '', pending: true }])
    try {
      if (tab === 'log') {
        const { data } = await api.post('/ai/parse', { text: msg })
        setMsgs(m => [...m.slice(0, -1), { role: 'assistant', content: data.message, saved: data.saved }])
        toast.success('Saved!', { icon: '✅' })
      } else {
        const history = chatMsgs.filter(m => !m.pending && m.role !== 'system').map(m => ({ role: m.role, content: m.content }))
        const { data } = await api.post('/ai/chat', { message: msg, history })
        setMsgs(m => [...m.slice(0, -1), { role: 'assistant', content: data.reply }])
      }
    } catch (err) {
      const detail = err?.response?.data?.detail || "Couldn't process that. Try again."
      setMsgs(m => [...m.slice(0, -1), { role: 'assistant', content: `⚠️ ${detail}` }])
    } finally { setLoading(false) }
  }

  const handleReceiptResult = (result) => {
    setTab('log')
    setLogMsgs(m => [
      ...m,
      { role: 'system', content: `📷 Receipt scanned · ${result.merchant}` },
      { role: 'assistant', content: '', receiptResult: result },
    ])
  }

  const TABS = [{ id: 'log', label: '⚡ Log' }, { id: 'receipt', label: '📷 Receipt' }, { id: 'chat', label: '💬 Ask AI' }]
  const chips = tab === 'log' ? LOG_CHIPS : CHAT_CHIPS

  return (
    <>
      {!open && (
        <button className="fi-ai-fab" onClick={() => setOpen(true)} title="AI Assistant">
          <Sparkles size={22} color="#4caf84" />
        </button>
      )}

      {open && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 50,
          display: 'flex', flexDirection: 'column',
          width: 385,
          height: tab === 'receipt' ? 570 : 555,
          background: '#f5f5f0', borderRadius: 20,
          border: '1px solid #e0e0d8',
          boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
          overflow: 'hidden',
          transition: 'height 0.2s ease',
        }}>

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 16px', background: '#0d3d3d', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={14} color="#4caf84" />
              <span style={{ color: '#fff', fontWeight: 600, fontSize: 13 }}>AI Assistant</span>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', padding: 2, display: 'flex' }}>
              <X size={16} />
            </button>
          </div>

          {/* Tab bar */}
          <div style={{ display: 'flex', borderBottom: '1px solid #e0e0d8', flexShrink: 0 }}>
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                flex: 1, padding: '9px 4px', fontSize: 11, fontWeight: 600,
                border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                fontFamily: 'DM Sans, sans-serif',
                background: tab === t.id ? '#fff' : '#f5f5f0',
                color: tab === t.id ? '#0d3d3d' : '#7a9a8e',
                borderBottom: tab === t.id ? '2px solid #0d3d3d' : '2px solid transparent',
              }}>{t.label}</button>
            ))}
          </div>

          {/* Receipt tab content */}
          {tab === 'receipt' && (
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <ReceiptScanner onResult={handleReceiptResult} />
            </div>
          )}

          {/* Log / Chat tab content */}
          {tab !== 'receipt' && (
            <>
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', background: '#f8f8f4' }}>
                {msgs.map((m, i) =>
                  m.receiptResult ? (
                    <div key={i} style={{ marginBottom: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                        <div style={{ width: 26, height: 26, borderRadius: 8, background: '#0d3d3d', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginRight: 7, marginTop: 2 }}>
                          <Camera size={12} color="#4caf84" />
                        </div>
                        <div style={{ maxWidth: '88%', borderRadius: 14, padding: '11px 13px', fontSize: 13, background: '#fdfdf8', border: '1px solid #e8e8e2', borderBottomLeftRadius: 3, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                          <ReceiptResultCard result={m.receiptResult} />
                        </div>
                      </div>
                    </div>
                  ) : <Bubble key={i} msg={m} />
                )}
                <div ref={bottomRef} />
              </div>

              <div style={{ padding: '8px 12px', display: 'flex', gap: 6, overflowX: 'auto', borderTop: '1px solid #e8e8e2', background: '#fff', flexShrink: 0 }}>
                {chips.map(c => (
                  <button key={c} onClick={() => send(c)} disabled={loading} style={{
                    flexShrink: 0, fontSize: 11, padding: '5px 11px', borderRadius: 999,
                    border: '1px solid #e0e0d8', background: '#f5f5f0', color: '#5a6a60',
                    cursor: 'pointer', whiteSpace: 'nowrap', opacity: loading ? 0.4 : 1,
                    fontFamily: 'DM Sans, sans-serif', transition: 'border-color 0.12s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#0d3d3d'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#e0e0d8'}>
                    {c}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderTop: '1px solid #e8e8e2', background: '#fff', flexShrink: 0 }}>
                <textarea ref={inputRef} value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
                  placeholder={tab === 'log' ? 'e.g. spent 500 on biryani…' : 'Ask about your finances…'}
                  rows={1} disabled={loading}
                  style={{
                    flex: 1, resize: 'none', borderRadius: 10, padding: '9px 12px',
                    fontSize: 13, border: '1.5px solid #e0e0d8', background: '#f5f5f0',
                    color: '#1a2828', fontFamily: 'DM Sans, sans-serif', outline: 'none',
                    maxHeight: 72, lineHeight: 1.4,
                  }}
                />
                <button onClick={() => send()} disabled={!input.trim() || loading} style={{
                  width: 36, height: 36, borderRadius: 10, border: 'none', background: '#0d3d3d',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', flexShrink: 0,
                  opacity: (!input.trim() || loading) ? 0.4 : 1, transition: 'opacity 0.15s',
                }}>
                  {loading
                    ? <Loader2 size={14} color="#fff" style={{ animation: 'fi-spin 0.7s linear infinite' }} />
                    : <Send size={14} color="#fff" />
                  }
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}
