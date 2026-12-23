import axios from 'axios'
import { getToken } from '../auth/tokenStore'
import { getLanguage } from '../i18n/i18n'
import { toApiError } from './errors'
import { serverHasStarted, waitForServerStart } from './serverStart'

/**
 * The ONLY place that talks HTTP. Pages call the functions in api/<module>.js, which use these helpers.
 * In development the base URL is "/api" on the Vite server, which forwards it to Spring Boot (vite.config.js).
 */
export const apiClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL ?? ''}/api`,
  headers: { Accept: 'application/json' },
})

let unauthorizedHandler = null

/** Calls made without a session, whose 401 is an ordinary answer (e.g. wrong password), not an expiry. */
const PUBLIC_CALLS = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/verify-email',
  '/auth/forgot-password',
  '/auth/reset-password',
])

/** AuthProvider registers what happens when a logged-in call answers 401 (the session has expired). */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

/** Called by the response interceptor; exported for tests. */
export function notifyUnauthorized() {
  unauthorizedHandler?.()
}

apiClient.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  // The backend writes its messages and emails in this language.
  config.headers.set('Accept-Language', getLanguage())
  return config
})

apiClient.interceptors.response.use(
  (response) => {
    serverHasStarted()
    return response
  },
  async (error) => {
    const answer = await waitForServerStart(error, (config) => apiClient.request(config))
    if (answer) return answer
    const apiError = toApiError(error)
    // Any 401 outside the public calls means the session is over: the token was rejected, or it reached its
    // 30-minute end here first (getToken() then sends none). A 401 from login means "wrong username or
    // password". Before 7 Nov 2026 only calls that carried a token counted, so a token that expired
    // in the browser left the user on the page with "Authentication is required…" (found in testing).
    if (apiError.status === 401 && axios.isAxiosError(error) && !PUBLIC_CALLS.has(error.config?.url)) {
      notifyUnauthorized()
    }
    return Promise.reject(apiError)
  },
)

/** GET and return `data` from the envelope. */
export async function apiGet(url, params) {
  const response = await apiClient.get(url, { params })
  return response.data.data
}

/** POST and return `data` from the envelope (undefined for 204 No Content). */
export async function apiPost(url, body) {
  const response = await apiClient.post(url, body)
  return response.data ? response.data.data : undefined
}

/** PUT and return `data` from the envelope. */
export async function apiPut(url, body) {
  const response = await apiClient.put(url, body)
  return response.data.data
}

/** PATCH and return `data` from the envelope. */
export async function apiPatch(url, body) {
  const response = await apiClient.patch(url, body)
  return response.data.data
}

/** DELETE and return `data` from the envelope (undefined for 204 No Content). */
export async function apiDelete(url) {
  const response = await apiClient.delete(url)
  return response.data ? response.data.data : undefined
}

/** POST and return the envelope's `message`, for answers that carry no data (e.g. register). */
export async function apiPostForMessage(url, body) {
  const response = await apiClient.post(url, body)
  return response.data.message
}

/** GET and return the envelope's `message`, for answers that carry no data (e.g. verify-email). */
export async function apiGetForMessage(url, params) {
  const response = await apiClient.get(url, { params })
  return response.data.message
}
