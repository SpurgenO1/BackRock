import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  listStockTransfers,
  createStockTransfer,
  postStockTransferToPicking,
  postStockTransferToInTransit,
  postStockTransferToReceiving,
  postStockTransferComplete,
} from '../../api/inventoryApi.js'
import { extractList } from '../../api/normalize.js'
import { getDefaultStoreId, isApiConfigured } from '../../api/config.js'
import AdminPageShell from '../../components/AdminPageShell.jsx'
import { adminTheme as t } from '../../styles/adminUI.js'
import { ApiError } from '../../api/http.js'

const FLOW = ['draft', 'picking', 'in_transit', 'receiving', 'completed']

function nextState(current) {
  const i = FLOW.indexOf(String(current || '').toLowerCase())
  if (i < 0 || i >= FLOW.length - 1) return null
  return FLOW[i + 1]
}

/**
 * @param {string|number} id
 * @param {string} target
 */
function advanceTransferRequest(id, target) {
  const t = String(target || '').toLowerCase()
  if (t === 'picking') return postStockTransferToPicking(id)
  if (t === 'in_transit') return postStockTransferToInTransit(id)
  if (t === 'receiving') return postStockTransferToReceiving(id)
  if (t === 'completed') return postStockTransferComplete(id)
  return Promise.reject(new Error(`Unknown transition: ${target}`))
}

export default function StockTransfers() {
  const qc = useQueryClient()
  const defaultStore = getDefaultStoreId()
  const [fromStore, setFromStore] = useState(defaultStore != null ? String(defaultStore) : '')
  const [toStore, setToStore] = useState('')
  const [note, setNote] = useState('')
  const [variantId, setVariantId] = useState('')
  const [qty, setQty] = useState('1')
  const [msg, setMsg] = useState('')

  const q = useQuery({
    queryKey: ['stock-transfers'],
    queryFn: () => listStockTransfers({ page_size: 100 }),
    enabled: isApiConfigured(),
  })

  const advanceMut = useMutation({
    mutationFn: ({ id, target }) => advanceTransferRequest(id, target),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock-transfers'] })
      setMsg('Transfer updated.')
    },
    onError: (e) => {
      setMsg(e instanceof ApiError ? String(e.payload?.detail ?? e.message) : String(e))
    },
  })

  const createMut = useMutation({
    mutationFn: () => {
      const from = Number(fromStore)
      const to = Number(toStore)
      const v = Number(variantId)
      const qn = Number(qty)
      if (!Number.isFinite(from) || !Number.isFinite(to)) {
        return Promise.reject(new Error('From and to store ids must be numbers.'))
      }
      if (!Number.isFinite(v)) {
        return Promise.reject(new Error('Variant id is required.'))
      }
      const line = { variant: v }
      if (Number.isFinite(qn) && qn >= 0) line.quantity_requested = qn
      return createStockTransfer({
        from_store: from,
        to_store: to,
        note: note.trim() || undefined,
        lines: [line],
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock-transfers'] })
      setMsg('Transfer created.')
      setNote('')
    },
    onError: (e) => {
      setMsg(e instanceof ApiError ? String(e.payload?.detail ?? e.message) : String(e))
    },
  })

  const shellSub =
    'Workflow: draft → picking → in_transit → receiving → completed (POST actions on each transfer).'

  if (!isApiConfigured()) {
    return (
      <AdminPageShell title="Stock transfers" subtitle={shellSub}>
        <p style={{ color: t.muted }}>API not configured.</p>
        <Link to="/admin" style={{ fontWeight: 700, color: t.accent }}>
          ← Dashboard
        </Link>
      </AdminPageShell>
    )
  }

  if (q.isLoading) {
    return (
      <AdminPageShell title="Stock transfers" subtitle={shellSub}>
        <p style={{ color: t.muted }}>Loading…</p>
      </AdminPageShell>
    )
  }

  if (q.isError) {
    return (
      <AdminPageShell title="Stock transfers" subtitle={shellSub}>
        <p style={{ color: '#B91C1C' }}>Could not load stock transfers.</p>
      </AdminPageShell>
    )
  }

  const rows = extractList(q.data)

  return (
    <AdminPageShell title="Stock transfers" subtitle={shellSub}>
      {msg ? <p style={{ fontWeight: 600, marginTop: '12px' }}>{msg}</p> : null}

      <section
        style={{
          marginTop: '8px',
          padding: '16px',
          border: `1px solid ${t.border}`,
          background: t.pageBg,
          borderRadius: t.radiusSm,
          maxWidth: '480px',
        }}
      >
        <h2 style={{ fontSize: '1rem', marginTop: 0 }}>New transfer</h2>
        <p style={{ fontSize: '0.8rem', color: t.muted, marginTop: 0 }}>
          <code>StockTransferCreateRequest</code> requires <code>from_store</code>, <code>to_store</code>, and{' '}
          <code>lines</code>.
        </p>
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>
          From store id
        </label>
        <input
          value={fromStore}
          onChange={(e) => setFromStore(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '12px', fontFamily: 'inherit', boxSizing: 'border-box' }}
        />
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>
          To store id
        </label>
        <input
          value={toStore}
          onChange={(e) => setToStore(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '12px', fontFamily: 'inherit', boxSizing: 'border-box' }}
        />
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>
          Variant id (line)
        </label>
        <input
          value={variantId}
          onChange={(e) => setVariantId(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '12px', fontFamily: 'inherit', boxSizing: 'border-box' }}
        />
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>
          Quantity requested
        </label>
        <input
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '12px', fontFamily: 'inherit', boxSizing: 'border-box' }}
        />
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>
          Note
        </label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '12px', fontFamily: 'inherit', boxSizing: 'border-box' }}
        />
        <button
          type="button"
          onClick={() => createMut.mutate()}
          disabled={createMut.isPending}
          style={{
            padding: '10px 18px',
            background: t.accent,
            color: t.surface,
            border: 'none',
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          Create draft
        </button>
      </section>

      <h2 style={{ fontSize: '1rem', marginTop: '32px' }}>Open transfers</h2>
      <ul style={{ listStyle: 'none', margin: '16px 0 0', padding: 0 }}>
        {rows.map((row) => {
          const o = /** @type {Record<string, unknown>} */ (row)
          const id = o.id ?? o.pk
          const st = String(o.state ?? o.status ?? '—')
          const nxt = nextState(st)
          return (
            <li
              key={String(id)}
              style={{
                border: `1px solid ${t.border}`,
                padding: '14px 16px',
                marginBottom: '10px',
                background: t.pageBg,
                borderRadius: t.radiusSm,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '12px',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <strong>#{String(id)}</strong>
                <span style={{ marginLeft: '12px', color: t.muted }}>{st}</span>
              </div>
              {nxt ? (
                <button
                  type="button"
                  disabled={advanceMut.isPending}
                  onClick={() => advanceMut.mutate({ id, target: nxt })}
                  style={{
                    padding: '8px 14px',
                    border: `1px solid ${t.accent}`,
                    background: t.surface,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  → {nxt.replace(/_/g, ' ')}
                </button>
              ) : (
                <span style={{ fontSize: '0.85rem', color: t.muted }}>Terminal</span>
              )}
            </li>
          )
        })}
      </ul>
      {rows.length === 0 ? <p>No transfers.</p> : null}
    </AdminPageShell>
  )
}
