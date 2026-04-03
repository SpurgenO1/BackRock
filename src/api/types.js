/**
 * @typedef {object} AuthTokens
 * @property {string} [access]
 * @property {string} [refresh]
 */

/**
 * @typedef {object} MeUser
 * @property {number|string} id
 * @property {string} [email]
 * @property {string} [username]
 * @property {boolean} [is_staff]
 * @property {boolean} [is_b2b]
 * @property {boolean} [user_may_use_retail_coupons]
 * @property {number|string} [b2b_group]
 */

/**
 * @typedef {object} CartLineNormalized
 * @property {string|number} lineId
 * @property {string|number} variantId
 * @property {string} name
 * @property {number} price
 * @property {number} quantity
 * @property {object} [raw]
 */

/**
 * @typedef {object} ProductSummary
 * @property {string|number} id
 * @property {string} [slug]
 * @property {string} [name]
 * @property {string} [title]
 * @property {number} [price]
 * @property {string} [image]
 * @property {string} [availability_type]
 */

export {}
