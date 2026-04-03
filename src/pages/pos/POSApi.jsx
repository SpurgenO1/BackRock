import { memo, useCallback, useDeferredValue, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { formatRupee, cardShadow, borderRadiusSm } from '../../styles/storeUI.js'
import { colors } from '../../theme/colors.js'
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

const ACCENT = colors.primaryBlue
const ACCENT_HOVER = colors.primaryBlueHover
const PANEL_BORDER = colors.borderGray
const MUTED = colors.textSecondary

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

  const panelBase = {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: colors.softBlack,
    borderRadius: borderRadiusSm,
    border: `1px solid ${colors.darkGray}`,
    overflow: 'hidden',
    boxShadow: cardShadow,
  }

  const lightPanel = {
    ...panelBase,
    backgroundColor: colors.white,
    border: `1px solid ${PANEL_BORDER}`,
  }

  if (bootstrap.isLoading || !sessionId) {
    return (
      <p style={{ padding: '24px', color: MUTED }}>Starting POS session…</p>
    )
  }

  if (bootstrap.isError) {
    return (
      <p style={{ padding: '24px', color: '#B91C1C' }}>
        Could not open a POS session. Check <code>pos-sessions/</code> on the API.
      </p>
    )
  }

  return (
    <div
      style={{
        display: 'flex',
        gap: '14px',
        width: '100%',
        minHeight: 'calc(100vh - 56px)',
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
        style={{ flex: '0 0 38%', maxWidth: '38%', minWidth: 0, ...panelBase }}
        className="pos-search-col"
      >
        <div
          style={{
            padding: '14px 16px',
            borderBottom: `1px solid ${colors.darkGray}`,
            backgroundColor: colors.primaryBlack,
          }}
        >
          <h2
            style={{
              margin: '0 0 8px',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: MUTED,
              textTransform: 'uppercase',
            }}
          >
            Variant search (API)
          </h2>
          {isB2B ? (
            <p style={{ margin: '0 0 8px', fontSize: '0.72rem', color: ACCENT }}>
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
                padding: '8px',
                fontFamily: 'inherit',
                fontSize: '0.8rem',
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
                marginBottom: '10px',
                padding: '8px',
                fontWeight: 700,
                background: ACCENT,
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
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
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '10px 12px',
              fontSize: '0.95rem',
              border: `1px solid ${colors.darkGray}`,
              borderRadius: borderRadiusSm,
              outline: 'none',
              backgroundColor: colors.softBlack,
              color: colors.white,
            }}
          />
        </div>
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: '8px',
            overflowY: 'auto',
            flex: 1,
            maxHeight: 'min(70vh, 560px)',
          }}
        >
          {variantQ.isFetching ? (
            <li style={{ padding: '16px', color: MUTED, textAlign: 'center' }}>Searching…</li>
          ) : null}
          {hits.map((v) => (
            <ApiVariantRow
              key={String(v.id)}
              variant={v}
              onAdd={() => addMut.mutate(v.id)}
            />
          ))}
          {debounced && !variantQ.isFetching && hits.length === 0 ? (
            <li style={{ padding: '20px', textAlign: 'center', color: MUTED }}>No variants</li>
          ) : null}
          {!debounced ? (
            <li style={{ padding: '20px', textAlign: 'center', color: MUTED }}>
              Type to search <code>pos/variant-search/</code>
            </li>
          ) : null}
        </ul>
      </section>

      <section style={{ flex: '1 1 62%', minWidth: 0, ...lightPanel }}>
        <div
          style={{
            padding: '14px 16px',
            borderBottom: `1px solid ${PANEL_BORDER}`,
            backgroundColor: colors.bgLight,
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: colors.textPrimary }}>
            Session #{String(sessionId)}
          </h2>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 10px', minHeight: '200px' }}>
          {lines.length === 0 ? (
            <div
              style={{
                minHeight: '180px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: MUTED,
              }}
            >
              Add lines from search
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
                      padding: '10px 8px',
                      borderBottom: `1px solid ${PANEL_BORDER}`,
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ flex: '1 1 120px', fontWeight: 600, fontSize: '0.9rem' }}>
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
                      <span style={{ minWidth: '26px', textAlign: 'center', fontWeight: 700 }}>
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
                        fontWeight: 700,
                        color: ACCENT,
                        marginLeft: 'auto',
                        fontSize: '0.88rem',
                      }}
                    >
                      {formatRupee(unit * qty)}
                    </span>
                    <button
                      type="button"
                      onClick={() => delMut.mutate(lineId)}
                      style={{
                        padding: '6px 10px',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#fff',
                        backgroundColor: '#DC2626',
                        border: 'none',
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
            padding: '14px 16px',
            borderTop: `1px solid ${PANEL_BORDER}`,
            backgroundColor: colors.bgLight,
          }}
        >
          {checkoutMsg ? (
            <p style={{ fontSize: '0.85rem', marginBottom: '10px', fontWeight: 600 }}>{checkoutMsg}</p>
          ) : null}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontWeight: 600, color: colors.darkGray }}>Total</span>
            <span style={{ fontSize: '1.45rem', fontWeight: 800, color: ACCENT }}>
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
              padding: '12px 16px',
              fontSize: '0.95rem',
              fontWeight: 700,
              color: '#fff',
              backgroundColor: lines.length === 0 ? '#94A3B8' : ACCENT,
              border: 'none',
              borderRadius: borderRadiusSm,
              cursor: lines.length === 0 ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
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
  width: '34px',
  height: '34px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: `1px solid ${colors.borderGray}`,
  borderRadius: '8px',
  backgroundColor: colors.white,
  cursor: 'pointer',
  fontSize: '1rem',
  fontWeight: 700,
  color: colors.primaryBlue,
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
        gap: '8px',
        padding: '8px 10px',
        marginBottom: '4px',
        borderRadius: borderRadiusSm,
        backgroundColor: hover ? 'rgba(37, 99, 235, 0.12)' : colors.primaryBlack,
        border: `1px solid ${hover ? ACCENT : colors.darkGray}`,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 600, color: colors.white, fontSize: '0.88rem' }}>{variant.name}</div>
        <div style={{ fontSize: '0.8rem', color: MUTED, marginTop: '2px' }}>
          <span style={{ color: ACCENT, fontWeight: 700 }}>{formatRupee(variant.price)}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={onAdd}
        style={{
          flexShrink: 0,
          padding: '8px 12px',
          fontWeight: 700,
          fontSize: '0.75rem',
          color: colors.white,
          backgroundColor: ACCENT,
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontFamily: 'inherit',
        }}
      >
        Add
      </button>
    </li>
  )
})
