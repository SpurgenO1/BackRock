import { ApiError, apiRequest, clearTokens, setTokens } from './http.js'
import { paths } from './paths.js'

/**
 * @param {string} usernameOrEmail
 * @param {string} password
 * @returns {Promise<import('./types.js').AuthTokens & Record<string, unknown>>}
 */
export async function obtainToken(usernameOrEmail, password) {
  const body = { username: usernameOrEmail, password }
  try {
    return await apiRequest(paths.authToken, {
      method: 'POST',
      body,
      skipAuth: true,
      skipCartSession: true,
    })
  } catch (e) {
    if (e instanceof ApiError && e.status === 400) {
      return apiRequest(paths.authToken, {
        method: 'POST',
        body: { email: usernameOrEmail, password },
        skipAuth: true,
        skipCartSession: true,
      })
    }
    throw e
  }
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
