import { apiRequest } from './http.js'
import { paths } from './paths.js'

/**
 * @param {Record<string, unknown>} body
 * @param {{ idempotencyKey: string }} opts
 */
export async function postCheckout(body, opts) {
  return apiRequest(paths.checkout, {
    method: 'POST',
    body,
    idempotencyKey: opts.idempotencyKey,
  })
}
