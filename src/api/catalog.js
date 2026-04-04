import { apiRequest } from './http.js'
import { paths } from './paths.js'

/**
 * @param {Record<string, string | number | undefined | null>} params
 */
export function buildQuery(params) {
  const u = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== '') u.set(k, String(v))
  }
  const s = u.toString()
  return s ? `?${s}` : ''
}

export async function listCategories(params = {}) {
  return apiRequest(`${paths.categories}${buildQuery(params)}`, { method: 'GET' })
}

export async function listBrands(params = {}) {
  return apiRequest(`${paths.brands}${buildQuery(params)}`, { method: 'GET' })
}

export async function listDeviceModels(params = {}) {
  return apiRequest(`${paths.deviceModels}${buildQuery(params)}`, { method: 'GET' })
}

export async function listProducts(params = {}) {
  return apiRequest(`${paths.products}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {string|number} slug — product slug (path `/products/{slug}/`) */
export async function getProduct(slug) {
  return apiRequest(`${paths.products}${encodeURIComponent(String(slug))}/`, { method: 'GET' })
}

/** @param {string|number} id */
export async function getVariant(id) {
  return apiRequest(`${paths.variants}${id}/`, { method: 'GET' })
}

export async function listVariants(params = {}) {
  return apiRequest(`${paths.variants}${buildQuery(params)}`, { method: 'GET' })
}
