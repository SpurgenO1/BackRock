/**
 * @param {unknown} raw
 * @returns {object[]}
 */
export function extractList(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw
  if (typeof raw === 'object') {
    const o = /** @type {Record<string, unknown>} */ (raw)
    if (Array.isArray(o.results)) return o.results
    if (Array.isArray(o.items)) return o.items
  }
  return []
}

/**
 * @param {unknown} raw
 * @returns {object[]}
 */
export function extractCartLines(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw
  if (typeof raw === 'object') {
    const o = /** @type {Record<string, unknown>} */ (raw)
    const keys = ['lines', 'cart_lines', 'cartlines', 'items', 'results']
    for (const k of keys) {
      if (Array.isArray(o[k])) return o[k]
    }
  }
  return []
}

/**
 * @param {object} line
 */
export function normalizeCartLine(line) {
  const variant =
    line.variant && typeof line.variant === 'object'
      ? line.variant
      : null
  const variantId =
    line.variant_id ??
    line.variant ??
    (variant && (variant.id ?? variant.pk)) ??
    line.variantId
  const name =
    line.variant_title ??
    line.product_title ??
    line.title ??
    line.name ??
    (variant && (variant.name ?? variant.sku)) ??
    `Item ${variantId ?? ''}`
  const price = Number(
    line.unit_price ?? line.price ?? line.line_total ?? 0,
  )
  const qty = Number(line.quantity ?? 1)
  return {
    lineId: line.id ?? line.line_id ?? line.pk,
    variantId,
    name: String(name),
    price: Number.isFinite(price) ? price : 0,
    quantity: Number.isFinite(qty) ? qty : 1,
    raw: line,
  }
}

/**
 * @param {unknown} raw
 */
export function normalizeCart(raw) {
  const lines = extractCartLines(raw).map(normalizeCartLine)
  const o = raw && typeof raw === 'object' ? /** @type {Record<string, unknown>} */ (raw) : {}
  const id = o.id ?? o.cart_id ?? o.pk
  return { id, lines, raw }
}
