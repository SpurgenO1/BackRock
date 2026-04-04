import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminPageShell from '../../components/AdminPageShell.jsx'
import { admin, adminTheme as t } from '../../styles/adminUI.js'

const formShell = {
  maxWidth: '560px',
  margin: '0 auto',
  padding: '28px 24px',
  backgroundColor: t.surface,
  borderRadius: admin.radius,
  boxShadow: admin.shadow,
  boxSizing: 'border-box',
  border: `1px solid ${t.border}`,
}

const label = {
  display: 'block',
  marginBottom: '8px',
  fontSize: '0.9rem',
  fontWeight: 600,
  color: t.text,
}

const fieldGap = { marginBottom: '20px' }

const input = {
  width: '100%',
  padding: '14px 16px',
  fontSize: '1rem',
  border: `1px solid ${t.border}`,
  borderRadius: admin.radiusSm,
  boxSizing: 'border-box',
  outline: 'none',
  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  fontFamily: 'inherit',
  backgroundColor: t.surface,
  color: t.text,
}

const select = {
  ...input,
  cursor: 'pointer',
}

const actions = {
  marginTop: '28px',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '12px',
  alignItems: 'center',
  justifyContent: 'center',
}

const submitBtn = {
  ...admin.primaryButton,
  flex: '1 1 auto',
  minWidth: '160px',
}

const secondaryLink = {
  color: t.muted,
  textDecoration: 'none',
  fontSize: '0.95rem',
  fontWeight: 500,
  padding: '10px 8px',
  transition: 'color 0.2s ease',
}

export default function AddProduct() {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [type, setType] = useState('in_stock')

  function handleSubmit(e) {
    e.preventDefault()
    alert(`Saved (demo): ${name || '(no name)'} — ₹${price || '0'} — ${type}`)
  }

  return (
    <AdminPageShell
      title="Add product"
      subtitle="Create a catalog item (demo save — wire to your API when ready)."
      breadcrumb={[
        { to: '/admin', label: 'Admin' },
        { to: '/admin/products', label: 'Products' },
        { label: 'Add' },
      ]}
      contain={false}
    >
      <form style={formShell} onSubmit={handleSubmit}>
        <div style={fieldGap}>
          <label htmlFor="product-name" style={label}>
            Product Name
          </label>
          <input
            id="product-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Phone Case"
            style={input}
            onFocus={(e) => {
              e.target.style.borderColor = t.accent
              e.target.style.boxShadow = '0 0 0 3px rgba(24, 24, 27, 0.12)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = t.border
              e.target.style.boxShadow = 'none'
            }}
          />
        </div>
        <div style={fieldGap}>
          <label htmlFor="product-price" style={label}>
            Price
          </label>
          <input
            id="product-price"
            type="number"
            min="0"
            step="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="499"
            style={input}
            onFocus={(e) => {
              e.target.style.borderColor = t.accent
              e.target.style.boxShadow = '0 0 0 3px rgba(24, 24, 27, 0.12)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = t.border
              e.target.style.boxShadow = 'none'
            }}
          />
        </div>
        <div style={fieldGap}>
          <label htmlFor="product-type" style={label}>
            Type
          </label>
          <select
            id="product-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            style={select}
            onFocus={(e) => {
              e.target.style.borderColor = t.accent
              e.target.style.boxShadow = '0 0 0 3px rgba(24, 24, 27, 0.12)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = t.border
              e.target.style.boxShadow = 'none'
            }}
          >
            <option value="in_stock">In stock</option>
            <option value="custom_order">Custom order</option>
            <option value="print_on_demand">Print on demand</option>
          </select>
        </div>
        <div style={actions}>
          <button
            type="submit"
            style={submitBtn}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = admin.primaryBlueHover
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = admin.primaryBlue
            }}
          >
            Save Product
          </button>
          <Link
            to="/admin/products"
            style={secondaryLink}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = t.text
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = t.muted
            }}
          >
            Cancel
          </Link>
        </div>
      </form>
    </AdminPageShell>
  )
}
