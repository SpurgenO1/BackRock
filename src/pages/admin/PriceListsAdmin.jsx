import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  listPriceLists,
  listPriceListItems,
  listCustomerGroups,
  listB2bCustomers,
} from '../../api/adminApi.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import AdminPageShell from '../../components/AdminPageShell.jsx'
import { adminPanel, adminTheme as t } from '../../styles/adminUI.js'

const preJson = {
  fontSize: '0.75rem',
  overflow: 'auto',
  padding: '12px',
  color: t.text,
  ...adminPanel,
}

export default function PriceListsAdmin() {
  const lists = useQuery({
    queryKey: ['price-lists'],
    queryFn: () => listPriceLists({ page_size: 200 }),
    enabled: isApiConfigured(),
  })
  const items = useQuery({
    queryKey: ['price-list-items'],
    queryFn: () => listPriceListItems({ page_size: 50 }),
    enabled: isApiConfigured(),
  })
  const groups = useQuery({
    queryKey: ['customer-groups'],
    queryFn: () => listCustomerGroups({ page_size: 200 }),
    enabled: isApiConfigured(),
  })
  const b2b = useQuery({
    queryKey: ['b2b-customers'],
    queryFn: () => listB2bCustomers({ page_size: 200 }),
    enabled: isApiConfigured(),
  })

  const sub = 'Read-only lists from the commerce API; extend with forms when write endpoints are confirmed.'

  if (!isApiConfigured()) {
    return (
      <AdminPageShell title="B2B price lists" subtitle={sub}>
        <p style={{ color: t.muted }}>Configure the API to manage B2B pricing.</p>
        <Link to="/admin" style={{ fontWeight: 700, color: t.accent }}>
          ← Dashboard
        </Link>
      </AdminPageShell>
    )
  }

  const L = (d) => (d ? extractList(d) : [])

  return (
    <AdminPageShell title="B2B price lists" subtitle={sub}>
      <section style={{ marginTop: '8px' }}>
        <h2 style={{ fontSize: '1rem', color: t.text }}>Price lists</h2>
        {lists.isLoading ? <p style={{ color: t.muted }}>Loading…</p> : lists.isError ? (
          <p style={{ color: t.danger }}>Error</p>
        ) : (
          <pre style={preJson}>{JSON.stringify(L(lists.data).slice(0, 20), null, 2)}</pre>
        )}
      </section>

      <section style={{ marginTop: '24px' }}>
        <h2 style={{ fontSize: '1rem', color: t.text }}>Sample line items (first page)</h2>
        {items.isLoading ? <p style={{ color: t.muted }}>Loading…</p> : items.isError ? (
          <p style={{ color: t.danger }}>Error</p>
        ) : (
          <pre style={preJson}>{JSON.stringify(L(items.data).slice(0, 15), null, 2)}</pre>
        )}
      </section>

      <section style={{ marginTop: '24px' }}>
        <h2 style={{ fontSize: '1rem', color: t.text }}>Customer groups</h2>
        {groups.isLoading ? <p style={{ color: t.muted }}>Loading…</p> : (
          <pre style={preJson}>{JSON.stringify(L(groups.data).slice(0, 20), null, 2)}</pre>
        )}
      </section>

      <section style={{ marginTop: '24px' }}>
        <h2 style={{ fontSize: '1rem', color: t.text }}>B2B customers</h2>
        {b2b.isLoading ? <p style={{ color: t.muted }}>Loading…</p> : (
          <pre style={preJson}>{JSON.stringify(L(b2b.data).slice(0, 20), null, 2)}</pre>
        )}
      </section>
    </AdminPageShell>
  )
}
