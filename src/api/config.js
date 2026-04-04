/**
 * API base URL — include /api/v1 with no trailing slash.
 * @example VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
 */
export function getApiBase() {
  const raw = import.meta.env.VITE_API_BASE_URL
  if (!raw || String(raw).trim() === '') return ''
  return String(raw).replace(/\/+$/, '')
}

export function isApiConfigured() {
  return Boolean(getApiBase())
}

/** Default store for pricing/checkout when the API expects a store id. */
export function getDefaultStoreId() {
  const v = import.meta.env.VITE_DEFAULT_STORE_ID
  if (v == null || String(v).trim() === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : String(v)
}

/**
 * Send cookies (e.g. `sessionid` cookieAuth) on cross-origin API calls.
 * Set `VITE_API_WITH_CREDENTIALS=true` when the API uses session auth from another origin.
 */
export function getFetchCredentials() {
  return import.meta.env.VITE_API_WITH_CREDENTIALS === 'true' ? 'include' : undefined
}
