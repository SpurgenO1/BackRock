import { Link } from 'react-router-dom'
import { products } from '../../utils/data.js'
import { admin, typeLabel } from '../../styles/adminUI.js'
import { colors } from '../../theme/colors.js'

const headerRow = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '16px',
  marginBottom: '24px',
}

const title = {
  margin: 0,
  color: colors.textPrimary,
  fontWeight: 700,
  fontSize: '1.75rem',
  letterSpacing: '-0.02em',
}

const addBtn = {
  ...admin.primaryButton,
  textDecoration: 'none',
  display: 'inline-block',
  textAlign: 'center',
}

const tableWrap = {
  backgroundColor: colors.white,
  borderRadius: admin.radius,
  boxShadow: admin.shadow,
  overflow: 'hidden',
  border: `1px solid ${colors.borderGray}`,
}

const table = {
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
  fontSize: '0.95rem',
}

const th = {
  textAlign: 'left',
  padding: '16px 20px',
  backgroundColor: colors.bgLight,
  color: colors.darkGray,
  fontWeight: 600,
  fontSize: '0.8rem',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  border: 'none',
}

const td = {
  padding: '16px 20px',
  color: colors.textPrimary,
  border: 'none',
  borderTop: `1px solid ${colors.borderGray}`,
  verticalAlign: 'middle',
}

const ghostBtn = {
  padding: '8px 14px',
  marginRight: '8px',
  fontSize: '0.85rem',
  fontWeight: 600,
  border: `1px solid ${colors.borderGray}`,
  borderRadius: '10px',
  backgroundColor: colors.white,
  color: colors.darkGray,
  cursor: 'pointer',
  fontFamily: 'inherit',
  transition: 'background-color 0.2s ease, border-color 0.2s ease',
}

const dangerBtn = {
  ...ghostBtn,
  marginRight: 0,
  color: '#B91C1C',
  borderColor: '#FECACA',
}

function Row({ product, onMouseEnter, onMouseLeave }) {
  return (
    <tr
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ transition: 'background-color 0.2s ease' }}
    >
      <td style={td}>{product.name}</td>
      <td style={{ ...td, fontWeight: 700, color: colors.primaryBlue }}>
        ₹{product.price}
      </td>
      <td style={td}>{typeLabel(product.type)}</td>
      <td style={{ ...td, whiteSpace: 'nowrap' }}>
        <button type="button" style={ghostBtn}>
          Edit
        </button>
        <button type="button" style={dangerBtn}>
          Delete
        </button>
      </td>
    </tr>
  )
}

export default function Products() {
  return (
    <div>
      <p style={{ margin: '0 0 16px' }}>
        <Link
          to="/admin"
          style={{
            fontSize: '0.875rem',
            fontWeight: 600,
            color: colors.textSecondary,
            textDecoration: 'none',
          }}
        >
          ← Admin Panel
        </Link>
      </p>
      <div style={headerRow}>
        <h1 style={title}>Products</h1>
        <Link
          to="/admin/products/add"
          style={addBtn}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = admin.primaryBlueHover
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = admin.primaryBlue
          }}
        >
          Add Product
        </Link>
      </div>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>Name</th>
              <th style={th}>Price</th>
              <th style={th}>Type</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <Row
                key={p.id}
                product={p}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = colors.bgLight
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent'
                }}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
