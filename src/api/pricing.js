import { apiRequest } from './http.js'
import { paths } from './paths.js'
import { buildQuery } from './catalog.js'

/**
 * @param {{ variant: string|number, store?: string|number }} q
 */
export async function resolvePricing(q) {
  return apiRequest(
    `${paths.pricingResolve}${buildQuery({
      variant: q.variant,
      store: q.store,
    })}`,
    { method: 'GET' },
  )
}
