import { apiRequest } from './http.js'
import { paths } from './paths.js'
import { buildQuery } from './catalog.js'

export async function listPosSessions(params = {}) {
  return apiRequest(`${paths.posSessions}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {Record<string, unknown>} body */
export async function createPosSession(body = {}) {
  return apiRequest(paths.posSessions, { method: 'POST', body })
}

/** @param {string|number} id */
export async function getPosSession(id) {
  return apiRequest(`${paths.posSessions}${id}/`, { method: 'GET' })
}

/** @param {string|number} id */
export async function patchPosSession(id, body) {
  return apiRequest(`${paths.posSessions}${id}/`, { method: 'PATCH', body })
}

/** @param {Record<string, unknown>} body */
export async function createPosLine(body) {
  return apiRequest(paths.posLines, { method: 'POST', body })
}

/** @param {string|number} lineId */
export async function patchPosLine(lineId, body) {
  return apiRequest(`${paths.posLines}${lineId}/`, { method: 'PATCH', body })
}

/** @param {string|number} lineId */
export async function deletePosLine(lineId) {
  return apiRequest(`${paths.posLines}${lineId}/`, { method: 'DELETE' })
}

export async function searchPosVariants(params = {}) {
  return apiRequest(`${paths.posVariantSearch}${buildQuery(params)}`, { method: 'GET' })
}

/**
 * @param {string|number} sessionId
 * @param {Record<string, unknown>} body
 * @param {{ idempotencyKey: string }} opts
 */
export async function checkoutPosSession(sessionId, body, opts) {
  return apiRequest(`${paths.posSessions}${sessionId}/checkout/`, {
    method: 'POST',
    body,
    idempotencyKey: opts.idempotencyKey,
  })
}
