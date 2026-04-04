import { apiRequest } from './http.js'
import { paths } from './paths.js'
import { buildQuery } from './catalog.js'

/**
 * @param {{ variant: string|number, store_id?: string|number }} q
 */
export async function resolvePricing(q) {
  return apiRequest(
    `${paths.pricingResolve}${buildQuery({
      variant: q.variant,
      store_id: q.store_id,
    })}`,
    { method: 'GET' },
  )
}
