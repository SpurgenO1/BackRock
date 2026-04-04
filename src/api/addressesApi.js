import { apiRequest } from './http.js'
import { paths } from './paths.js'
import { buildQuery } from './catalog.js'

export async function listAddresses(params = {}) {
  return apiRequest(`${paths.addresses}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {Record<string, unknown>} body — AddressRequest */
export async function createAddress(body) {
  return apiRequest(paths.addresses, { method: 'POST', body })
}

/** @param {string|number} id */
export async function getAddress(id) {
  return apiRequest(`${paths.addresses}${id}/`, { method: 'GET' })
}

/** @param {string|number} id @param {Record<string, unknown>} body — AddressRequest */
export async function updateAddress(id, body) {
  return apiRequest(`${paths.addresses}${id}/`, { method: 'PUT', body })
}

/** @param {string|number} id @param {Record<string, unknown>} body — PatchedAddressRequest */
export async function patchAddress(id, body) {
  return apiRequest(`${paths.addresses}${id}/`, { method: 'PATCH', body })
}

/** @param {string|number} id */
export async function deleteAddress(id) {
  return apiRequest(`${paths.addresses}${id}/`, { method: 'DELETE' })
}
