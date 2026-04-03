import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  staffGetOrder,
  staffPatchOrder,
  staffPatchOrderLine,
} from '../../api/adminApi.js'
import { isApiConfigured } from '../../api/config.js'
import { adminTheme as t } from '../../styles/adminUI.js'
import { formatRupee } from '../../styles/storeUI.js'
import { ApiError } from '../../api/http.js'

function orderLines(order) {
  if (!order || typeof order !== 'object') return []
  const o = /** @type {Record<string, unknown>} */ (order)
  const raw = o.lines ?? o.order_lines ?? o.items
  return Array.isArray(raw) ? raw : []
}

export default function StaffOrderDetail() {
  const { id } = useParams()
  const qc = useQueryClient()
  const [orderStatus, setOrderStatus] = useState('')
  const [linePatches, setLinePatches] = useState(/** @type {Record<string, string>} */ ({}))
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const q = useQuery({
    queryKey: ['staff-order', id],
    queryFn: () => staffGetOrder(id),
    enabled: isApiConfigured() && Boolean(id),
  })

  const patchOrderMut = useMutation({
    mutationFn: () => staffPatchOrder(id, { status: orderStatus }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['staff-order', id] })
      qc.invalidateQueries({ queryKey: ['staff-orders'] })
      setMsg('Order updated.')
      setErr('')
    },
    onError: (e) => {
      setMsg('')
      setErr(e instanceof ApiError ? String(e.payload?.detail ?? e.message) : String(e))
    },
  })

  const patchLineMut = useMutation({
    mutationFn: ({ lineId, body }) => staffPatchOrderLine(id, lineId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['staff-order', id] })
      setMsg('Line updated.')
      setErr('')
    },
    onError: (e) => {
      setMsg('')
      setErr(e instanceof ApiError ? String(e.payload?.detail ?? e.message) : String(e))
    },
  })

  if (!isApiConfigured()) {
    return (
      <div>
        <Link to="/admin/orders">← Staff orders</Link>
        <p>API not configured.</p>
      </div>
    )
  }

  if (q.isLoading) return <p>Loading…</p>
  if (q.isError || !q.data) {
    return (
      <div>
        <Link to="/admin/orders" style={{ fontWeight: 700 }}>← Staff orders</Link>
        <p style={{ color: '#B91C1C', marginTop: '16px' }}>Order not found or access denied.</p>
      </div>
    )
  }

  const order = q.data
  const o = /** @type {Record<string, unknown>} */ (order)
  const lines = orderLines(order)
  const oid = o.id ?? o.pk ?? id

  return (
    <div style={{ maxWidth: '720px' }}>
      <Link to="/admin/orders" style={{ fontWeight: 700, color: t.muted }}>
        ← Staff orders
      </Link>
      <h1 className="br-display" style={{ fontSize: '1.65rem', marginTop: '16px' }}>
        Order {String(o.order_number ?? o.number ?? oid)}
      </h1>

      {msg ? <p style={{ color: '#15803d', fontWeight: 600 }}>{msg}</p> : null}
      {err ? <p style={{ color: '#B91C1C' }}>{err}</p> : null}

      <section
        style={{
          marginTop: '20px',
          padding: '16px',
          border: `1px solid ${t.border}`,
          background: t.surface,
        }}
      >
        <h2 style={{ fontSize: '1rem', marginTop: 0 }}>Order status</h2>
        <p style={{ fontSize: '0.85rem', color: t.muted }}>
          Current: <strong>{String(o.status ?? '—')}</strong>
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <input
            value={orderStatus}
            onChange={(e) => setOrderStatus(e.target.value)}
            placeholder="New status (e.g. processing)"
            style={{
              flex: '1 1 200px',
              padding: '10px 12px',
              border: `1px solid ${t.border}`,
              fontFamily: 'inherit',
            }}
          />
          <button
            type="button"
            disabled={!orderStatus.trim() || patchOrderMut.isPending}
            onClick={() => patchOrderMut.mutate()}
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
            Save order
          </button>
        </div>
      </section>

      <h2 style={{ fontSize: '1rem', marginTop: '28px' }}>Lines</h2>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {lines.map((line, i) => {
          const l = /** @type {Record<string, unknown>} */ (line)
          const lineId = l.id ?? l.pk ?? i
          const title = String(l.title ?? l.name ?? l.variant_title ?? `Line ${i + 1}`)
          const qty = l.quantity ?? 1
          const price = l.unit_price ?? l.price
          const pj = l.print_job ?? l.printJob
          const vc = l.vendor_case ?? l.vendorCase
          const draft =
            linePatches[String(lineId)] ??
            (l.status != null ? String(l.status) : '')

          return (
            <li
              key={String(lineId)}
              style={{
                border: `1px solid ${t.border}`,
                padding: '14px 16px',
                marginBottom: '12px',
                background: t.surface,
              }}
            >
              <div style={{ fontWeight: 700 }}>{title}</div>
              <div style={{ fontSize: '0.9rem', color: t.muted, marginTop: '6px' }}>
                Qty {String(qty)}
                {price != null ? <> · {formatRupee(Number(price))}</> : null}
              </div>
              {(pj || vc) && (
                <div style={{ marginTop: '10px', fontSize: '0.8rem', color: t.muted }}>
                  {pj ? (
                    <div>
                      POD: {String((/** @type {Record<string, unknown>} */ (pj)).status ?? '—')}{' '}
                      <Link to="/admin/pod-queue" style={{ fontWeight: 600 }}>Queue →</Link>
                    </div>
                  ) : null}
                  {vc ? (
                    <div style={{ marginTop: '4px' }}>
                      Vendor: {String((/** @type {Record<string, unknown>} */ (vc)).status ?? '—')}{' '}
                      <Link to="/admin/vendor-cases" style={{ fontWeight: 600 }}>Cases →</Link>
                    </div>
                  ) : null}
                </div>
              )}
              <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <input
                  value={draft}
                  onChange={(e) =>
                    setLinePatches((prev) => ({ ...prev, [String(lineId)]: e.target.value }))
                  }
                  placeholder="Line status"
                  style={{
                    flex: '1 1 160px',
                    padding: '8px 10px',
                    border: `1px solid ${t.border}`,
                    fontFamily: 'inherit',
                    fontSize: '0.9rem',
                  }}
                />
                <button
                  type="button"
                  disabled={!draft.trim() || patchLineMut.isPending}
                  onClick={() =>
                    patchLineMut.mutate({
                      lineId,
                      body: { status: draft.trim() },
                    })
                  }
                  style={{
                    padding: '8px 14px',
                    background: t.surface,
                    border: `1px solid ${t.accent}`,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  Update line
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      {lines.length === 0 ? <p style={{ color: t.muted }}>No lines on this order payload.</p> : null}
    </div>
  )
}
