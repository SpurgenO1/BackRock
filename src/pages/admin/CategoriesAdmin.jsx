import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { listCategories } from '../../api/catalog.js'
import { extractList } from '../../api/normalize.js'
import { isApiConfigured } from '../../api/config.js'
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

  if (!isApiConfigured()) {
    return (
      <div>
        <p style={{ color: t.muted }}>API not configured.</p>
        <Link to="/admin" style={{ fontWeight: 700 }}>← Dashboard</Link>
      </div>
    )
  }

  if (q.isLoading) return <p>Loading…</p>
  if (q.isError) return <p style={{ color: '#B91C1C' }}>Could not load categories.</p>

  const flat = extractList(q.data)

  return (
    <div>
      <h1 className="br-display" style={{ fontSize: '1.65rem', marginTop: 0 }}>Categories</h1>
      <p style={{ color: t.muted, maxWidth: '40rem' }}>
        Tree from <code>GET /categories/</code>. Drag-and-drop reorder can plug in here when the API supports ordering.
      </p>
      <ul style={{ marginTop: '24px', padding: 0 }}>
        {flat.map((c) => (
          <Row key={String(c.id ?? c.pk)} c={c} />
        ))}
      </ul>
    </div>
  )
}
