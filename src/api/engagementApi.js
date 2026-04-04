import { apiRequest } from './http.js'
import { paths } from './paths.js'
import { buildQuery } from './catalog.js'

export async function listReviews(params = {}) {
  return apiRequest(`${paths.productReviews}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {Record<string, unknown>} body — ProductReviewWriteRequest */
export async function createReview(body) {
  return apiRequest(paths.productReviews, { method: 'POST', body })
}

export async function listWishlist(params = {}) {
  return apiRequest(`${paths.wishlistItems}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {Record<string, unknown>} body — WishlistItemRequest ({ variant }) */
export async function addWishlistItem(body) {
  return apiRequest(paths.wishlistItems, { method: 'POST', body })
}

/** @param {string|number} id */
export async function removeWishlistItem(id) {
  return apiRequest(`${paths.wishlistItems}${id}/`, { method: 'DELETE' })
}
