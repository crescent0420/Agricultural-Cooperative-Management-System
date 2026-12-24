import { apiGet, apiPost } from './client'

// Links an administrator makes to show ACMS to somebody without an account (BR-33). USER_MANAGE.

/** sortBy id, createdAt, expiresAt. The links themselves are not in the answer. */
export function listDemoLinks(params) {
  return apiGet('/demo-links', { ...params })
}

/** 201 with the link's token, which the system never shows again; 422 when there are no demo accounts. */
export function createDemoLink({ label, days }) {
  return apiPost('/demo-links', { label, days })
}

/** Stops the link and the visits it opened, at once. 409 when it has already stopped. */
export function turnOffDemoLink(id) {
  return apiPost(`/demo-links/${id}/turn-off`)
}
