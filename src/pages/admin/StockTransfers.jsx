import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  listStockTransfers,
  patchStockTransfer,
  createStockTransfer,
} from '../../api/inventoryApi.js'
import { extractList } from '../../api/normalize.js'
import { getDefaultStoreId, isApiConfigured } from '../../api/config.js'
import { adminTheme as t } from '../../styles/adminUI.js'
import { ApiError } from '../../api/http.js'

const FLOW = ['draft', 'picking', 'in_transit', 'receiving', 'completed']

function nextStatus(current) {
  const i = FLOW.indexOf(String(current || '').toLowerCase())
  if (i < 0 || i >= FLOW.length - 1) return null
  return FLOW[i + 1]
}

export default function StockTransfers() {
  const qc = useQueryClient()
  const defaultStore = getDefaultStoreId()
  const [fromStore, setFromStore] = useState(defaultStore != null ? String(defaultStore) : '')
  const [toStore, setToStore] = useState('')
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState('')

  const q = useQuery({
    queryKey: ['stock-transfers'],
    queryFn: () => listStockTransfers({ page_size: 100 }),
    enabled: isApiConfigured(),
  })

  const advanceMut = useMutation({
    mutationFn: ({ id, status }) => patchStockTransfer(id, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock-transfers'] })
      setMsg('Transfer updated.')
    },
    onError: (e) => {
      setMsg(e instanceof ApiError ? String(e.payload?.detail ?? e.message) : String(e))
    },
  })

  const createMut = useMutation({
    mutationFn: () =>
      createStockTransfer({
        from_store: fromStore || undefined,
        to_store: toStore || undefined,
        source_store: fromStore || undefined,
        destination_store: toStore || undefined,
        notes: note || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock-transfers'] })
      setMsg('Transfer created.')
      setNote('')
    },
    onError: (e) => {
      setMsg(e instanceof ApiError ? String(e.payload?.detail ?? e.message) : String(e))
    },
  })

  if (!isApiConfigured()) {
    return (
      <div>
        <p style={{ color: t.muted }}>API not configured.</p>
        <Link to="/admin" style={{ fontWeight: 700 }}>← Dashboard</Link>
      </div>
    )
  }

  if (q.isLoading) return <p>Loading…</p>
  if (q.isError) {
    return <p style={{ color: '#B91C1C' }}>Could not load stock transfers.</p>
  }

  const rows = extractList(q.data)

  return (
    <div>
      <h1 className="br-display" style={{ fontSize: '1.65rem', marginTop: 0 }}>Stock transfers</h1>
      <p style={{ color: t.muted, maxWidth: '42rem' }}>
        Workflow: draft → picking → in_transit → receiving → completed. Exact enum values may differ on your API; adjust PATCH body if needed.
      </p>
      {msg ? <p style={{ fontWeight: 600, marginTop: '12px' }}>{msg}</p> : null}

      <section
        style={{
          marginTop: '24px',
          padding: '16px',
          border: `1px solid ${t.border}`,
          background: t.surface,
          maxWidth: '480px',
        }}
      >
        <h2 style={{ fontSize: '1rem', marginTop: 0 }}>New transfer (minimal)</h2>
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
          const st = String(o.status ?? o.state ?? '—')
          const nxt = nextStatus(st)
          return (
            <li
              key={String(id)}
              style={{
                border: `1px solid ${t.border}`,
                padding: '14px 16px',
                marginBottom: '10px',
                background: t.surface,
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
                  onClick={() => advanceMut.mutate({ id, status: nxt })}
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
    </div>
  )
}
