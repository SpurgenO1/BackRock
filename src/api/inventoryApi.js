import { apiRequest } from './http.js'
import { paths } from './paths.js'
import { buildQuery } from './catalog.js'

export async function listStockItems(params = {}) {
  return apiRequest(`${paths.stockItems}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {string|number} id */
export async function getStockItem(id) {
  return apiRequest(`${paths.stockItems}${id}/`, { method: 'GET' })
}

/** @param {string|number} id */
export async function patchStockItem(id, body) {
  return apiRequest(`${paths.stockItems}${id}/`, { method: 'PATCH', body })
}

export async function listStockTransfers(params = {}) {
  return apiRequest(`${paths.stockTransfers}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {string|number} id */
export async function getStockTransfer(id) {
  return apiRequest(`${paths.stockTransfers}${id}/`, { method: 'GET' })
}

/** @param {Record<string, unknown>} body */
export async function createStockTransfer(body) {
  return apiRequest(paths.stockTransfers, { method: 'POST', body })
}

/** @param {string|number} id */
export async function patchStockTransfer(id, body) {
  return apiRequest(`${paths.stockTransfers}${id}/`, { method: 'PATCH', body })
}
