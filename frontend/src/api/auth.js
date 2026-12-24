import { apiGet, apiGetForMessage, apiPatch, apiPost, apiPostForMessage } from './client'

/** POST /api/auth/login (public). 401 wrong credentials, 422 email not verified. */
export function login(username, password) {
  return apiPost('/auth/login', { username, password })
}

/** GET /api/auth/demo (public): the roles a visitor can open in the demo; empty when the demo is off. */
export async function getDemoRoles() {
  return (await apiGet('/auth/demo')) ?? []
}

/** POST /api/auth/demo (public): logs in as the demo account of that role. The token can only read. */
export function openDemo(role) {
  return apiPost('/auth/demo', { role })
}

/** GET /api/auth/me: who the token belongs to, with role, district, farmer link and permissions. */
export function getCurrentUser() {
  return apiGet('/auth/me')
}

/** PATCH /api/auth/me: saves the user's own full name (empty: no name) and returns the updated user. */
export function updateAccount(fullName) {
  return apiPatch('/auth/me', { fullName })
}

/**
 * POST /api/auth/me/email: emails a link to the new address; the address changes when it is opened. 400 wrong
 * password, 409 address in use, 429 asked less than 2 minutes ago. Returns the backend's message.
 */
export function requestEmailChange(newEmail, currentPassword) {
  return apiPostForMessage('/auth/me/email', { newEmail, currentPassword })
}

/** POST /api/auth/me/username: 400 wrong password, 409 username in use. Returns the updated user. */
export function changeUsername(username, currentPassword) {
  return apiPost('/auth/me/username', { username, currentPassword })
}

/** POST /api/auth/change-password: 204. The current token stops working afterwards. */
export function changePassword(currentPassword, newPassword) {
  return apiPost('/auth/change-password', { currentPassword, newPassword })
}

/** POST /api/auth/register (public): returns the backend's confirmation message. */
export function register(username, email) {
  return apiPostForMessage('/auth/register', { username, email })
}

/**
 * GET /api/auth/verify-email (public): confirms the email address with the token from the email link. Works once;
 * returns the backend's confirmation message, or fails with 400 for an invalid, used or expired link.
 */
export function verifyEmail(token) {
  return apiGetForMessage('/auth/verify-email', { token })
}

/**
 * POST /api/auth/forgot-password (public): asks for an email with a reset link. The message is the same whether or
 * not the address has an account, so nobody can use this page to find out who has one.
 */
export function forgotPassword(email) {
  return apiPostForMessage('/auth/forgot-password', { email })
}

/** POST /api/auth/reset-password (public): 400 for an invalid, used or expired link, or a password that is too weak. */
export function resetPassword(token, newPassword) {
  return apiPostForMessage('/auth/reset-password', { token, newPassword })
}
