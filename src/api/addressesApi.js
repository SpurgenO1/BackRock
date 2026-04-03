import { apiRequest } from './http.js'
import { paths } from './paths.js'
import { buildQuery } from './catalog.js'

export async function listAddresses(params = {}) {
  return apiRequest(`${paths.addresses}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {Record<string, unknown>} body */
export async function createAddress(body) {
  return apiRequest(paths.addresses, { method: 'POST', body })
}
