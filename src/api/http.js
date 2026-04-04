import { getApiBase, getFetchCredentials } from './config.js'
import { getOrCreateCartSessionId } from './cartSession.js'

const ACCESS = 'br_access_token'
const REFRESH = 'br_refresh_token'

export class ApiError extends Error {
  constructor(status, body, payload) {
    super(typeof body === 'string' ? body : `HTTP ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.body = body
    this.payload = payload
  }
}

export function getAccessToken() {
  try {
    return localStorage.getItem(ACCESS)
  } catch {
    return null
  }
}

export function getRefreshToken() {
  try {
    return localStorage.getItem(REFRESH)
  } catch {
    return null
  }
}

export function setTokens(access, refresh) {
  try {
    if (access) localStorage.setItem(ACCESS, access)
    else localStorage.removeItem(ACCESS)
    if (refresh) localStorage.setItem(REFRESH, refresh)
    else localStorage.removeItem(REFRESH)
  } catch {
    /* ignore */
  }
}

export function clearTokens() {
  setTokens(null, null)
}

let refreshPromise = null

async function doRefresh() {
  const base = getApiBase()
  const rt = getRefreshToken()
  if (!base || !rt) return false
  const url = `${base}/auth/token/refresh/`
  const creds = getFetchCredentials()
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh: rt }),
    ...(creds ? { credentials: creds } : {}),
  })
  if (!res.ok) {
    clearTokens()
    return false
  }
  const data = await res.json().catch(() => ({}))
  const access = data.access
  if (!access) {
    clearTokens()
    return false
  }
  setTokens(access, getRefreshToken())
  return true
}

function tryRefreshToken() {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

/**
 * @param {string} path - path under base (e.g. /me/ or me/)
 * @param {RequestInit & { body?: object, idempotencyKey?: string, skipAuth?: boolean, skipCartSession?: boolean }} options
 */
export async function apiRequest(path, options = {}) {
  const base = getApiBase()
  if (!base) {
    throw new Error('VITE_API_BASE_URL is not set')
  }

  const url = `${base}${path.startsWith('/') ? path : `/${path}`}`
  const headers = new Headers(options.headers || {})

  const isForm = options.body instanceof FormData
  if (
    options.body != null &&
    typeof options.body === 'object' &&
    !isForm &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json')
  }

  if (!options.skipAuth) {
    const token = getAccessToken()
    if (token) headers.set('Authorization', `Bearer ${token}`)
  }

  if (!options.skipCartSession) {
    const sid = getOrCreateCartSessionId()
    if (sid) headers.set('X-Cart-Session', sid)
  }

  if (options.idempotencyKey) {
    headers.set('Idempotency-Key', String(options.idempotencyKey))
  }

  const method = (options.method || 'GET').toUpperCase()
  let serializedBody = undefined
  if (options.body != null && method !== 'GET' && method !== 'HEAD') {
    if (isForm) {
      serializedBody = options.body
    } else if (typeof options.body === 'object') {
      serializedBody = JSON.stringify(options.body)
    } else {
      serializedBody = options.body
    }
  }

  const defaultCreds = getFetchCredentials()
  const init = {
    method,
    headers,
    credentials: options.credentials ?? defaultCreds,
    signal: options.signal,
    cache: options.cache,
    redirect: options.redirect,
    referrer: options.referrer,
    integrity: options.integrity,
    keepalive: options.keepalive,
    mode: options.mode,
    referrerPolicy: options.referrerPolicy,
  }
  if (serializedBody !== undefined) init.body = serializedBody

  let res = await fetch(url, init)

  if (res.status === 401 && !options.skipAuth && getRefreshToken()) {
    const ok = await tryRefreshToken()
    if (ok) {
      const t = getAccessToken()
      if (t) headers.set('Authorization', `Bearer ${t}`)
      res = await fetch(url, { ...init, headers })
    }
  }

  if (!res.ok) {
    let text = await res.text()
    let payload = null
    try {
      payload = JSON.parse(text)
    } catch {
      /* plain text */
    }
    throw new ApiError(res.status, text, payload)
  }

  if (res.status === 204) return null

  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) {
    return res.json()
  }
  return res.text()
}
