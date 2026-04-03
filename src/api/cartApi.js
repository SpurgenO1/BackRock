import { apiRequest } from './http.js'
import { paths } from './paths.js'

export async function fetchCart() {
  return apiRequest(paths.cart, { method: 'GET' })
}

export async function deleteCart() {
  return apiRequest(paths.cart, { method: 'DELETE' })
}

export async function mergeCart() {
  return apiRequest(paths.cartMerge, { method: 'POST', body: {} })
}

/**
 * @param {{ variant: string|number, quantity?: number, [k: string]: unknown }} body
 */
export async function createCartLine(body) {
  return apiRequest(paths.cartLines, { method: 'POST', body })
}

/**
 * @param {string|number} id
 * @param {Record<string, unknown>} body
 */
export async function patchCartLine(id, body) {
  return apiRequest(`${paths.cartLines}${id}/`, { method: 'PATCH', body })
}

/** @param {string|number} id */
export async function deleteCartLine(id) {
  return apiRequest(`${paths.cartLines}${id}/`, { method: 'DELETE' })
}
