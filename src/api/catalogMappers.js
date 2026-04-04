import { extractList } from './normalize.js'

/**
 * Map API availability to storefront `type` used by getAvailabilityInfo.
 * @param {string|undefined} availabilityType
 */
export function availabilityToType(availabilityType) {
  const t = String(availabilityType || 'in_stock').toLowerCase()
  if (t === 'print_on_demand' || t === 'pod') return 'print_on_demand'
  if (t === 'custom_order' || t === 'custom') return 'custom_order'
  if (t === 'in_stock' || t === 'instock') return 'in_stock'
  return 'in_stock'
}

/**
 * @param {Record<string, unknown>} p
 */
export function mapProductFromApi(p) {
  const id = p.id ?? p.pk
  const name = String(p.name ?? p.title ?? `Product ${id}`)
  const price = Number(p.price ?? p.retail_price ?? p.min_price ?? 0)
  const compareRaw = Number(p.compare_at_price ?? p.msrp ?? 0)
  const slug = p.slug != null ? String(p.slug) : String(id)
  const type = availabilityToType(
    /** @type {string|undefined} */ (p.availability_type ?? p.availabilityType),
  )
  const categorySlug =
    p.category_slug != null
      ? String(p.category_slug)
      : p.category != null && typeof p.category === 'object' && p.category !== null && 'slug' in p.category
        ? String(/** @type {{ slug?: string }} */ (p.category).slug)
        : p.category != null && typeof p.category !== 'number'
          ? String(p.category)
          : null
  const swatches = Array.isArray(p.color_options)
    ? p.color_options.map((x) => String(x))
    : Array.isArray(p.swatches)
      ? p.swatches.map((x) => String(x))
      : []
  const isNew = Boolean(p.is_new ?? p.is_featured ?? p.featured)
  const compareAtPrice =
    Number.isFinite(compareRaw) && compareRaw > 0 && compareRaw > price ? compareRaw : null
  return {
    id,
    slug,
    name,
    price: Number.isFinite(price) ? price : 0,
    compareAtPrice,
    type,
    categorySlug,
    isNew,
    swatches,
    image:
      p.primary_image_url ??
      p.primary_image ??
      p.image ??
      p.thumbnail ??
      null,
    raw: p,
  }
}

/**
 * @param {unknown} raw
 */
export function productsFromListResponse(raw) {
  return extractList(raw).map((x) => mapProductFromApi(/** @type {Record<string, unknown>} */ (x)))
}

/**
 * @param {Record<string, unknown>} v
 */
export function mapVariantFromApi(v) {
  const id = v.id ?? v.pk
  const name = String(v.name ?? v.sku ?? v.title ?? `Variant ${id}`)
  const price = Number(v.price ?? v.retail_price ?? 0)
  const productId = v.product ?? v.product_id
  const type = availabilityToType(
    /** @type {string|undefined} */ (v.availability_type ?? v.availabilityType),
  )
  return {
    id,
    name,
    price: Number.isFinite(price) ? price : 0,
    type,
    productId,
    sku: v.sku != null ? String(v.sku) : null,
    raw: v,
  }
}
