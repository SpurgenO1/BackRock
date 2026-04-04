import { memo, useCallback, useDeferredValue, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { formatRupee } from '../../styles/storeUI.js'
import { pos, posPanel, posHeader, posInputStyle } from '../../styles/posUI.js'
import { getDefaultStoreId } from '../../api/config.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { extractList } from '../../api/normalize.js'
import { mapVariantFromApi } from '../../api/catalogMappers.js'
import {
  listPosSessions,
  createPosSession,
  getPosSession,
  searchPosVariants,
  createPosLine,
  patchPosLine,
  deletePosLine,
  patchPosSession,
  checkoutPosSession,
} from '../../api/posApi.js'
import { listB2bCustomers } from '../../api/adminApi.js'
import { ApiError } from '../../api/http.js'

function sid(row) {
  const o = /** @type {Record<string, unknown>} */ (row)
  return o.id ?? o.pk
}

function sessionLines(session) {
  if (!session || typeof session !== 'object') return []
  const s = /** @type {Record<string, unknown>} */ (session)
  return extractList(s.lines ?? s.pos_lines ?? [])
}

export default function POSApi() {
  const qc = useQueryClient()
  const { me } = useAuth()
  const storeId = getDefaultStoreId()
  const isB2B = Boolean(me?.is_b2b)
  const [search, setSearch] = useState('')
  const debounced = useDeferredValue(search.trim())
  const [b2bPick, setB2bPick] = useState('')
  const [checkoutMsg, setCheckoutMsg] = useState('')

  const bootstrap = useQuery({
    queryKey: ['pos-session-bootstrap', String(storeId ?? '')],
    queryFn: async () => {
      const data = await listPosSessions({ page_size: 10 })
      const rows = extractList(data)
      if (rows.length) return rows[0]
      return createPosSession({ store: storeId ?? undefined })
    },
  })

  const sessionId = useMemo(() => sid(bootstrap.data), [bootstrap.data])

  const sessionQ = useQuery({
    queryKey: ['pos-session', sessionId],
    queryFn: () => getPosSession(sessionId),
    enabled: Boolean(sessionId),
  })

  const b2bQ = useQuery({
    queryKey: ['b2b-customers', 'pos'],
    queryFn: () => listB2bCustomers({ page_size: 200 }),
    enabled: isB2B,
  })

  const variantQ = useQuery({
    queryKey: ['pos-variant-search', debounced],
    queryFn: () =>
      searchPosVariants({ search: debounced, q: debounced, query: debounced }),
    enabled: debounced.length >= 1,
  })

  const lines = sessionLines(sessionQ.data)
  const total = useMemo(() => {
    let sum = 0
    for (const line of lines) {
      const l = /** @type {Record<string, unknown>} */ (line)
      const q = Number(l.quantity ?? 1)
      const p = Number(l.unit_price ?? l.price ?? 0)
      sum += p * q
    }
    return sum
  }, [lines])

  const invalidateSession = useCallback(() => {
    qc.invalidateQueries({ queryKey: ['pos-session', sessionId] })
  }, [qc, sessionId])

  const addMut = useMutation({
    mutationFn: (variantId) =>
      createPosLine({
        session: sessionId,
        pos_session: sessionId,
        variant: variantId,
        quantity: 1,
      }),
    onSuccess: invalidateSession,
  })

  const patchQtyMut = useMutation({
    mutationFn: ({ lineId, quantity }) => patchPosLine(lineId, { quantity }),
    onSuccess: invalidateSession,
  })

  const delMut = useMutation({
    mutationFn: (lineId) => deletePosLine(lineId),
    onSuccess: invalidateSession,
  })

  const attachB2B = useMutation({
    mutationFn: () =>
      patchPosSession(sessionId, {
        customer: b2bPick || undefined,
        b2b_customer: b2bPick || undefined,
      }),
    onSuccess: invalidateSession,
  })

  const payMut = useMutation({
    mutationFn: async () => {
      const key =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `pos_${Date.now()}`
      return checkoutPosSession(sessionId, {}, { idempotencyKey: key })
    },
    onSuccess: (data) => {
      setCheckoutMsg(
        data?.receipt_number ?? data?.bill_number ?? data?.id
          ? `Checked out: ${String(data.receipt_number ?? data.bill_number ?? data.id)}`
          : 'Checkout complete.',
      )
      qc.invalidateQueries({ queryKey: ['pos-session', sessionId] })
      qc.invalidateQueries({ queryKey: ['pos-session-bootstrap'] })
    },
    onError: (e) => {
      setCheckoutMsg(
        e instanceof ApiError ? String(e.payload?.detail ?? e.message) : String(e),
      )
    },
  })

  const hits = useMemo(() => {
    return extractList(variantQ.data).map((v) =>
      mapVariantFromApi(/** @type {Record<string, unknown>} */ (v)),
    )
  }, [variantQ.data])

  const b2bRows = extractList(b2bQ.data)
  const inputBase = posInputStyle()

  if (bootstrap.isLoading || !sessionId) {
    return (
      <div
        style={{
          maxWidth: '480px',
          margin: '0 auto',
          padding: '28px 24px',
          background: pos.white,
          borderRadius: pos.radius,
          border: `1px solid ${pos.border}`,
          boxShadow: pos.shadow,
          color: pos.muted,
          textAlign: 'center',
        }}
      >
        Starting POS session…
      </div>
    )
  }

  if (bootstrap.isError) {
    return (
      <div
        style={{
          maxWidth: '520px',
          margin: '0 auto',
          padding: '24px',
          background: pos.dangerBg,
          borderRadius: pos.radius,
          border: `1px solid #FECACA`,
          color: pos.danger,
        }}
      >
        Could not open a POS session. Check <code>pos-sessions/</code> on the API.
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'flex',
        gap: '18px',
        width: '100%',
        maxWidth: '1320px',
        margin: '0 auto',
        minHeight: 'calc(100vh - 120px)',
        boxSizing: 'border-box',
        alignItems: 'stretch',
      }}
      className="pos-layout"
    >
      <style>{`
        @media (max-width: 768px) {
          .pos-layout { flex-direction: column !important; }
          .pos-search-col { flex: 1 1 auto !important; max-width: 100% !important; }
        }
      `}</style>

      <section
        style={{ flex: '0 0 38%', maxWidth: '38%', minWidth: 0, ...posPanel() }}
        className="pos-search-col"
      >
        <div style={posHeader()}>
          <h2
            className="br-display"
            style={{
              margin: '0 0 6px',
              fontSize: 'clamp(1.05rem, 2.2vw, 1.25rem)',
              fontWeight: 800,
              color: pos.text,
              letterSpacing: '-0.02em',
            }}
          >
            Variant search
          </h2>
          <p
            style={{
              margin: '0 0 10px',
              fontSize: '0.65rem',
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: pos.muted,
            }}
          >
            API · pos/variant-search
          </p>
          {isB2B ? (
            <p style={{ margin: '0 0 10px', fontSize: '0.8rem', fontWeight: 700, color: pos.accent }}>
              B2B — attach customer for list pricing
            </p>
          ) : null}
          {isB2B && b2bRows.length > 0 ? (
            <select
              value={b2bPick}
              onChange={(e) => setB2bPick(e.target.value)}
              style={{
                width: '100%',
                marginBottom: '10px',
                padding: '10px 12px',
                fontFamily: 'inherit',
                fontSize: '0.85rem',
                border: `1px solid ${pos.border}`,
                borderRadius: pos.radiusSm,
                background: pos.white,
                color: pos.text,
              }}
            >
              <option value="">Retail (no B2B customer)</option>
              {b2bRows.map((c) => {
                const o = /** @type {Record<string, unknown>} */ (c)
                const id = o.id ?? o.pk
                const label = String(o.company_name ?? o.name ?? o.email ?? id)
                return (
                  <option key={String(id)} value={String(id)}>
                    {label}
                  </option>
                )
              })}
            </select>
          ) : null}
          {isB2B && b2bPick ? (
            <button
              type="button"
              onClick={() => attachB2B.mutate()}
              disabled={attachB2B.isPending}
              style={{
                width: '100%',
                marginBottom: '12px',
                padding: '10px 14px',
                fontWeight: 800,
                fontSize: '0.8rem',
                background: pos.gradient,
                color: '#fff',
                border: 'none',
                borderRadius: pos.radiusSm,
                cursor: 'pointer',
                fontFamily: 'inherit',
                boxShadow: pos.shadowCta,
              }}
            >
              Apply B2B customer to session
            </button>
          ) : null}
          <input
            autoFocus
            type="search"
            placeholder="Search variants (SKU, name)…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search variants"
            style={inputBase}
            onFocus={(e) => {
              e.target.style.borderColor = pos.accent
              e.target.style.boxShadow = '0 0 0 3px rgba(230, 81, 0, 0.18)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = pos.border
              e.target.style.boxShadow = 'none'
            }}
          />
        </div>
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: '12px',
            overflowY: 'auto',
            flex: 1,
            maxHeight: 'min(70vh, 560px)',
            background: pos.listWell,
          }}
        >
          {variantQ.isFetching ? (
            <li style={{ padding: '16px', color: pos.muted, textAlign: 'center' }}>Searching…</li>
          ) : null}
          {hits.map((v) => (
            <ApiVariantRow
              key={String(v.id)}
              variant={v}
              onAdd={() => addMut.mutate(v.id)}
            />
          ))}
          {debounced && !variantQ.isFetching && hits.length === 0 ? (
            <li style={{ padding: '20px', textAlign: 'center', color: pos.muted }}>No variants</li>
          ) : null}
          {!debounced ? (
            <li style={{ padding: '20px', textAlign: 'center', color: pos.muted }}>
              Type to search <code>pos/variant-search/</code>
            </li>
          ) : null}
        </ul>
      </section>

      <section style={{ flex: '1 1 62%', minWidth: 0, ...posPanel() }}>
        <div style={posHeader()}>
          <h2
            className="br-display"
            style={{
              margin: 0,
              fontSize: 'clamp(1.05rem, 2.2vw, 1.25rem)',
              fontWeight: 800,
              color: pos.text,
              letterSpacing: '-0.02em',
            }}
          >
            Session #{String(sessionId)}
          </h2>
          <p style={{ margin: '6px 0 0', fontSize: '0.8rem', color: pos.muted }}>
            Lines sync with the API; checkout posts to the server.
          </p>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', minHeight: '200px', background: pos.white }}>
          {lines.length === 0 ? (
            <div
              style={{
                minHeight: '200px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: pos.muted,
                fontSize: '0.95rem',
                border: `1px dashed ${pos.border}`,
                borderRadius: pos.radiusSm,
                background: pos.listWell,
              }}
            >
              Add lines from search on the left
            </div>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {lines.map((line) => {
                const l = /** @type {Record<string, unknown>} */ (line)
                const lineId = l.id ?? l.pk
                const varObj =
                  l.variant && typeof l.variant === 'object'
                    ? /** @type {Record<string, unknown>} */ (l.variant)
                    : null
                const name = String(
                  varObj?.name ?? l.variant_name ?? l.title ?? `Line ${lineId}`,
                )
                const qty = Number(l.quantity ?? 1)
                const unit = Number(l.unit_price ?? l.price ?? 0)
                return (
                  <li
                    key={String(lineId)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '12px 10px',
                      marginBottom: '8px',
                      borderRadius: pos.radiusSm,
                      border: `1px solid ${pos.border}`,
                      background: pos.white,
                      flexWrap: 'wrap',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                    }}
                  >
                    <span style={{ flex: '1 1 120px', fontWeight: 700, fontSize: '0.9rem', color: pos.text }}>
                      {name}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() =>
                          qty > 1
                            ? patchQtyMut.mutate({ lineId, quantity: qty - 1 })
                            : delMut.mutate(lineId)
                        }
                        style={qtyBtnStyle}
                      >
                        −
                      </button>
                      <span style={{ minWidth: '28px', textAlign: 'center', fontWeight: 800, color: pos.text }}>
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => patchQtyMut.mutate({ lineId, quantity: qty + 1 })}
                        style={qtyBtnStyle}
                      >
                        +
                      </button>
                    </div>
                    <span
                      style={{
                        fontWeight: 800,
                        color: pos.accent,
                        marginLeft: 'auto',
                        fontSize: '0.9rem',
                      }}
                    >
                      {formatRupee(unit * qty)}
                    </span>
                    <button
                      type="button"
                      onClick={() => delMut.mutate(lineId)}
                      style={{
                        padding: '8px 12px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: pos.danger,
                        backgroundColor: pos.dangerBg,
                        border: `1px solid #FECACA`,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      Remove
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div
          style={{
            padding: '16px 18px',
            borderTop: `1px solid ${pos.border}`,
            background: pos.footerWash,
          }}
        >
          {checkoutMsg ? (
            <p style={{ fontSize: '0.88rem', marginBottom: '12px', fontWeight: 700, color: pos.text }}>
              {checkoutMsg}
            </p>
          ) : null}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '14px' }}>
            <span
              style={{
                fontWeight: 700,
                color: pos.muted,
                fontSize: '0.8rem',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              Total
            </span>
            <span style={{ fontSize: 'clamp(1.5rem, 3vw, 1.85rem)', fontWeight: 800, color: pos.accent }}>
              {formatRupee(total)}
            </span>
          </div>
          <button
            type="button"
            disabled={lines.length === 0 || payMut.isPending}
            onClick={() => {
              setCheckoutMsg('')
              payMut.mutate()
            }}
            style={{
              width: '100%',
              padding: '14px 18px',
              fontSize: '1rem',
              fontWeight: 800,
              letterSpacing: '0.04em',
              color: '#fff',
              background: lines.length === 0 || payMut.isPending ? pos.muted : pos.gradient,
              border: 'none',
              borderRadius: pos.radiusSm,
              cursor: lines.length === 0 || payMut.isPending ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              boxShadow: lines.length === 0 || payMut.isPending ? 'none' : pos.shadowCta,
              opacity: lines.length === 0 ? 0.55 : 1,
            }}
          >
            {payMut.isPending ? 'Processing…' : 'Checkout (API)'}
          </button>
        </div>
      </section>
    </div>
  )
}

const qtyBtnStyle = {
  width: '36px',
  height: '36px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: `1px solid ${pos.border}`,
  borderRadius: '10px',
  backgroundColor: pos.white,
  cursor: 'pointer',
  fontSize: '1.05rem',
  fontWeight: 800,
  color: pos.accent,
  fontFamily: 'inherit',
}

const ApiVariantRow = memo(function ApiVariantRow({ variant, onAdd }) {
  const [hover, setHover] = useState(false)
  return (
    <li
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        padding: '12px 12px',
        marginBottom: '8px',
        borderRadius: pos.radiusSm,
        backgroundColor: pos.white,
        border: `1px solid ${hover ? pos.accent : pos.border}`,
        boxShadow: hover ? '0 4px 14px rgba(230, 81, 0, 0.12)' : '0 1px 2px rgba(0,0,0,0.04)',
        transition: `border-color ${pos.transition}, box-shadow ${pos.transition}`,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 700, color: pos.text, fontSize: '0.9rem', lineHeight: 1.35 }}>{variant.name}</div>
        <div style={{ fontSize: '0.82rem', color: pos.muted, marginTop: '4px' }}>
          <span style={{ color: pos.accent, fontWeight: 800 }}>{formatRupee(variant.price)}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={onAdd}
        style={{
          flexShrink: 0,
          padding: '10px 16px',
          fontWeight: 800,
          fontSize: '0.75rem',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: '#fff',
          background: pos.gradient,
          border: 'none',
          borderRadius: '10px',
          cursor: 'pointer',
          fontFamily: 'inherit',
          boxShadow: pos.shadowCta,
        }}
      >
        Add
      </button>
    </li>
  )
})
