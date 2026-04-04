import { apiRequest, clearTokens, setTokens } from './http.js'
import { paths } from './paths.js'

/**
 * @param {string} email
 * @param {string} password
 * @returns {Promise<import('./types.js').AuthTokens & Record<string, unknown>>}
 */
export async function obtainToken(email, password) {
  return apiRequest(paths.authToken, {
    method: 'POST',
    body: { email, password },
    skipAuth: true,
    skipCartSession: true,
  })
}

/** @param {Record<string, unknown>} body — RegisterRequest */
export async function registerAccount(body) {
  return apiRequest(paths.authRegister, {
    method: 'POST',
    body,
    skipAuth: true,
    skipCartSession: true,
  })
}

/** @returns {Promise<import('./types.js').MeUser | null>} */
export async function fetchMe() {
  return apiRequest(paths.me, { method: 'GET' })
}

/** @param {Record<string, unknown>} patch */
export async function patchMe(patch) {
  return apiRequest(paths.me, { method: 'PATCH', body: patch })
}

export function persistSession(access, refresh) {
  setTokens(access, refresh ?? null)
}

export function endSession() {
  clearTokens()
}
