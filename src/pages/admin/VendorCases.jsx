import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { staffListVendorCases, staffPatchVendorCase } from '../../api/adminApi.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import AdminPageShell from '../../components/AdminPageShell.jsx'
import { adminTheme as t } from '../../styles/adminUI.js'
import { ApiError } from '../../api/http.js'

export default function VendorCases() {
  const qc = useQueryClient()
  const [drafts, setDrafts] = useState(/** @type {Record<string, string>} */ ({}))
  const [msg, setMsg] = useState('')

  const q = useQuery({
    queryKey: ['staff-vendor-cases'],
    queryFn: () => staffListVendorCases({ page_size: 100 }),
    enabled: isApiConfigured(),
  })

  const patchMut = useMutation({
    mutationFn: ({ id, body }) => staffPatchVendorCase(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['staff-vendor-cases'] })
      setMsg('Case updated.')
    },
    onError: (e) => {
      setMsg(
        e instanceof ApiError ? String(e.payload?.detail ?? e.message) : String(e),
      )
    },
  })

  const sub =
    'Outsourced custom fulfillment from staff-vendor-line-cases/. Status fields depend on your API.'

  if (!isApiConfigured()) {
    return (
      <AdminPageShell title="Vendor cases" subtitle={sub}>
        <p style={{ color: t.muted }}>Set VITE_API_BASE_URL for vendor / custom line cases.</p>
        <Link to="/admin" style={{ fontWeight: 700, color: t.accent }}>
          ← Dashboard
        </Link>
      </AdminPageShell>
    )
  }

  if (q.isLoading) {
    return (
      <AdminPageShell title="Vendor cases" subtitle={sub}>
        <p style={{ color: t.muted }}>Loading…</p>
      </AdminPageShell>
    )
  }

  if (q.isError) {
    return (
      <AdminPageShell title="Vendor cases" subtitle={sub}>
        <p style={{ color: '#B91C1C' }}>Could not load vendor cases.</p>
      </AdminPageShell>
    )
  }

  const rows = extractList(q.data)

  return (
    <AdminPageShell title="Vendor PO / custom cases" subtitle={sub}>
      {msg ? (
        <p style={{ marginTop: '12px', fontSize: '0.9rem', fontWeight: 600, color: t.text }}>
          {msg}
        </p>
      ) : null}
      {rows.length === 0 ? (
        <p>No open cases.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: '24px 0 0', padding: 0 }}>
          {rows.map((row) => {
            const o = /** @type {Record<string, unknown>} */ (row)
            const id = o.id ?? o.pk
            const orderRef = o.order ?? o.order_id
            const draft =
              drafts[String(id)] ?? (o.status != null ? String(o.status) : '')

            return (
              <li
                key={String(id)}
                style={{
                  border: `1px solid ${t.border}`,
                  padding: '14px 16px',
                  marginBottom: '10px',
                  background: t.pageBg,
                  borderRadius: t.radiusSm,
                  fontSize: '0.9rem',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
                  <strong>#{String(id)}</strong>
                  {orderRef != null ? (
                    <Link
                      to={`/admin/orders/${String(orderRef)}`}
                      style={{ fontWeight: 700, color: t.accent }}
                    >
                      Order #{String(orderRef)}
                    </Link>
                  ) : null}
                </div>
                <div
                  style={{
                    marginTop: '12px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                    alignItems: 'center',
                  }}
                >
                  <input
                    value={draft}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [String(id)]: e.target.value }))
                    }
                    placeholder="Status"
                    style={{
                      flex: '1 1 160px',
                      padding: '8px 10px',
                      border: `1px solid ${t.border}`,
                      fontFamily: 'inherit',
                    }}
                  />
                  <button
                    type="button"
                    disabled={!draft.trim() || patchMut.isPending}
                    onClick={() => patchMut.mutate({ id, body: { status: draft.trim() } })}
                    style={{
                      padding: '8px 14px',
                      background: t.accent,
                      color: t.surface,
                      border: 'none',
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    Save
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </AdminPageShell>
  )
}
