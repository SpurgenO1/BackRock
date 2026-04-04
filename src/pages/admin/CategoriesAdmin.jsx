import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { listCategories } from '../../api/catalog.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
import AdminPageShell from '../../components/AdminPageShell.jsx'
import { adminTheme as t } from '../../styles/adminUI.js'

function Row({ c, depth = 0 }) {
  const id = c.id ?? c.pk
  const name = String(c.name ?? c.title ?? id)
  const children = Array.isArray(c.children) ? c.children : []
  return (
    <li style={{ marginLeft: depth * 16, marginBottom: '8px', listStyle: 'none' }}>
      <span style={{ fontWeight: 700 }}>{name}</span>
      {c.slug != null ? (
        <span style={{ marginLeft: '8px', color: t.muted, fontSize: '0.85rem' }}>
          /{String(c.slug)}
        </span>
      ) : null}
      {children.length > 0 ? (
        <ul style={{ margin: '8px 0 0', padding: 0 }}>
          {children.map((ch) => (
            <Row key={String(ch.id ?? ch.pk)} c={ch} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

export default function CategoriesAdmin() {
  const q = useQuery({
    queryKey: ['categories', 'admin-tree'],
    queryFn: () => listCategories({ page_size: 500 }),
    enabled: isApiConfigured(),
  })

  const sub =
    'Tree from GET /categories/. Drag-and-drop reorder can plug in here when the API supports ordering.'

  if (!isApiConfigured()) {
    return (
      <AdminPageShell title="Categories" subtitle={sub}>
        <p style={{ color: t.muted }}>API not configured.</p>
        <Link to="/admin" style={{ fontWeight: 700, color: t.accent }}>
          ← Dashboard
        </Link>
      </AdminPageShell>
    )
  }

  if (q.isLoading) {
    return (
      <AdminPageShell title="Categories" subtitle={sub}>
        <p style={{ color: t.muted }}>Loading…</p>
      </AdminPageShell>
    )
  }

  if (q.isError) {
    return (
      <AdminPageShell title="Categories" subtitle={sub}>
        <p style={{ color: '#B91C1C' }}>Could not load categories.</p>
      </AdminPageShell>
    )
  }

  const flat = extractList(q.data)

  return (
    <AdminPageShell title="Categories" subtitle={sub}>
      <ul style={{ marginTop: '8px', padding: 0 }}>
        {flat.map((c) => (
          <Row key={String(c.id ?? c.pk)} c={c} />
        ))}
      </ul>
    </AdminPageShell>
  )
}
