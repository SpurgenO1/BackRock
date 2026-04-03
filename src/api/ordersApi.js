import { apiRequest } from './http.js'
import { paths } from './paths.js'
import { buildQuery } from './catalog.js'

export async function listOrders(params = {}) {
  return apiRequest(`${paths.orders}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {string|number} id */
export async function getOrder(id) {
  return apiRequest(`${paths.orders}${id}/`, { method: 'GET' })
}
