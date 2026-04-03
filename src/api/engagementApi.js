import { apiRequest } from './http.js'
import { paths } from './paths.js'
import { buildQuery } from './catalog.js'

export async function listReviews(params = {}) {
  return apiRequest(`${paths.reviews}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {Record<string, unknown>} body */
export async function createReview(body) {
  return apiRequest(paths.reviews, { method: 'POST', body })
}

export async function listWishlist(params = {}) {
  return apiRequest(`${paths.wishlist}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {Record<string, unknown>} body */
export async function addWishlistItem(body) {
  return apiRequest(paths.wishlist, { method: 'POST', body })
}

/** @param {string|number} id */
export async function removeWishlistItem(id) {
  return apiRequest(`${paths.wishlist}${id}/`, { method: 'DELETE' })
}
