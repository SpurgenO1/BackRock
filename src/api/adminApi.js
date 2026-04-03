import { ApiError, apiRequest } from './http.js'
import { paths } from './paths.js'
import { buildQuery } from './catalog.js'

export async function staffListOrders(params = {}) {
  return apiRequest(`${paths.staffOrders}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {string|number} id */
export async function staffGetOrder(id) {
  return apiRequest(`${paths.staffOrders}${id}/`, { method: 'GET' })
}

/**
 * @param {string|number} id
 * @param {Record<string, unknown>} body
 */
export async function staffPatchOrder(id, body) {
  return apiRequest(`${paths.staffOrders}${id}/`, { method: 'PATCH', body })
}

/**
 * Order line update — tries nested URL first (common DRF pattern).
 * @param {string|number} orderId
 * @param {string|number} lineId
 * @param {Record<string, unknown>} body
 */
export async function staffPatchOrderLine(orderId, lineId, body) {
  try {
    return await apiRequest(
      `${paths.staffOrders}${orderId}/lines/${lineId}/`,
      { method: 'PATCH', body },
    )
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      return apiRequest(`${paths.staffOrders}lines/${lineId}/`, { method: 'PATCH', body })
    }
    throw e
  }
}

export async function staffListPrintJobs(params = {}) {
  return apiRequest(`${paths.staffPrintJobs}${buildQuery(params)}`, { method: 'GET' })
}

export async function staffListVendorCases(params = {}) {
  return apiRequest(`${paths.staffVendorLineCases}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {string|number} id */
export async function staffPatchVendorCase(id, body) {
  return apiRequest(`${paths.staffVendorLineCases}${id}/`, { method: 'PATCH', body })
}

export async function listPriceLists(params = {}) {
  return apiRequest(`${paths.priceLists}${buildQuery(params)}`, { method: 'GET' })
}

export async function listPriceListItems(params = {}) {
  return apiRequest(`${paths.priceListItems}${buildQuery(params)}`, { method: 'GET' })
}

export async function listCustomerGroups(params = {}) {
  return apiRequest(`${paths.customerGroups}${buildQuery(params)}`, { method: 'GET' })
}

export async function listB2bCustomers(params = {}) {
  return apiRequest(`${paths.b2bCustomers}${buildQuery(params)}`, { method: 'GET' })
}

export async function getDashboardSummary(params = {}) {
  return apiRequest(`${paths.reportsDashboardSummary}${buildQuery(params)}`, { method: 'GET' })
}

export async function getSalesByDay(params = {}) {
  return apiRequest(`${paths.reportsSalesByDay}${buildQuery(params)}`, { method: 'GET' })
}
