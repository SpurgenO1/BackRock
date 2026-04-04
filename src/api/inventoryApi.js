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

/** @param {Record<string, unknown>} body — StockTransferCreateRequest */
export async function createStockTransfer(body) {
  return apiRequest(paths.stockTransfers, { method: 'POST', body })
}

/** @param {string|number} id @param {Record<string, unknown>} body — PatchedStockTransferNoteRequest */
export async function patchStockTransferNote(id, body) {
  return apiRequest(`${paths.stockTransfers}${id}/`, { method: 'PATCH', body })
}

/** @param {string|number} id */
export async function postStockTransferToPicking(id) {
  return apiRequest(`${paths.stockTransfers}${id}/to-picking/`, { method: 'POST' })
}

/** @param {string|number} id */
export async function postStockTransferToInTransit(id) {
  return apiRequest(`${paths.stockTransfers}${id}/to-in-transit/`, { method: 'POST' })
}

/** @param {string|number} id */
export async function postStockTransferToReceiving(id) {
  return apiRequest(`${paths.stockTransfers}${id}/to-receiving/`, { method: 'POST' })
}

/**
 * @param {string|number} id
 * @param {Record<string, unknown>} [body] — TransferCompleteRequest (`received` map)
 */
export async function postStockTransferComplete(id, body) {
  return apiRequest(`${paths.stockTransfers}${id}/complete/`, {
    method: 'POST',
    ...(body !== undefined ? { body } : {}),
  })
}

/** @param {string|number} id */
export async function postStockTransferCancel(id) {
  return apiRequest(`${paths.stockTransfers}${id}/cancel/`, { method: 'POST' })
}
