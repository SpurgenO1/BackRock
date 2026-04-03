const KEY = 'br_x_cart_session'

function randomId() {
  const a = new Uint8Array(16)
  crypto.getRandomValues(a)
  return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Guest cart header — min 16 chars per API contract */
export function getOrCreateCartSessionId() {
  try {
    let v = localStorage.getItem(KEY)
    if (v && v.length >= 16) return v
    v = `br_${Date.now().toString(36)}_${randomId()}`
    localStorage.setItem(KEY, v)
    return v
  } catch {
    return `br_fallback_${randomId()}`
  }
}

export function clearCartSessionId() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
