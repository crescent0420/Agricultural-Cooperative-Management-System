import { apiDelete, apiGet, apiPost } from './client'

// Users ask for another role; an administrator approves, or denies with a reason (BR-32).

/** The logged-in user's newest request, or null when they never asked. */
export async function getMyRoleRequest() {
  return (await apiGet('/auth/me/role-request')) ?? null
}

/** 201; 400 district does not fit the role, 409 a request already waits / this is already the user's role. */
export function askForRole({ role, districtId, reason }) {
  return apiPost('/auth/me/role-request', { role, districtId, reason })
}

/** Only while it waits; 404 afterwards. */
export function cancelMyRoleRequest() {
  return apiDelete('/auth/me/role-request')
}

/** Administrators (USER_MANAGE). sortBy id, createdAt; status PENDING, APPROVED, DENIED, CANCELLED or nothing. */
export function listRoleRequests(params) {
  return apiGet('/role-requests', { ...params })
}

/** Gives the user the role. 409 already decided, one's own request, or the farmer already has an account. */
export function approveRoleRequest(id, { districtId, farmerId }) {
  return apiPost(`/role-requests/${id}/approve`, { districtId, farmerId })
}

/** The user sees the reason and gets it by email. 409 already decided, or one's own request. */
export function denyRoleRequest(id, reason) {
  return apiPost(`/role-requests/${id}/deny`, { reason })
}
