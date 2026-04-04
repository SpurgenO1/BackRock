import { apiRequest } from './http.js'
import { paths } from './paths.js'
import { buildQuery } from './catalog.js'

export async function staffListOrders(params = {}) {
  return apiRequest(`${paths.staffOrders}${buildQuery(params)}`, { method: 'GET' })
}

/** @param {string|number} orderNumber */
export async function staffGetOrder(orderNumber) {
  return apiRequest(`${paths.staffOrders}${encodeURIComponent(String(orderNumber))}/`, {
    method: 'GET',
  })
}

/**
 * @param {string|number} orderNumber
 * @param {Record<string, unknown>} body — PatchedStaffOrderStatusRequest ({ status })
 */
export async function staffPatchOrderStatus(orderNumber, body) {
  return apiRequest(
    `${paths.staffOrders}${encodeURIComponent(String(orderNumber))}/status/`,
    { method: 'PATCH', body },
  )
}

/**
 * @param {string|number} lineId
 * @param {Record<string, unknown>} body — PatchedStaffOrderLineFulfillmentRequest
 */
export async function staffPatchOrderLine(lineId, body) {
  return apiRequest(`${paths.staffOrderLines}${lineId}/`, { method: 'PATCH', body })
}

/** @param {string|number} orderNumber */
export async function staffIssueInvoice(orderNumber) {
  return apiRequest(
    `${paths.staffOrders}${encodeURIComponent(String(orderNumber))}/issue-invoice/`,
    { method: 'POST' },
  )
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
