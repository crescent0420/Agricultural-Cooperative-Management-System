import { apiClient, apiDelete, apiPut } from './client'

/** userId null = the logged-in user's own picture; another id needs USER_MANAGE (System Administrator). */
const address = (userId) => (userId == null ? '/auth/me/picture' : `/users/${userId}/picture`)

/** The picture (a JPEG Blob). An <img src="…"> cannot send the login token, so it is loaded like any other call. */
export async function getPicture(userId) {
  const response = await apiClient.get(address(userId), { responseType: 'blob', headers: { Accept: 'image/jpeg' } })
  return response.data
}

/** Saves a small JPEG Blob (utils/squarePicture.js) and returns the updated account. */
export function savePicture(userId, picture) {
  const form = new FormData()
  form.append('picture', picture, 'picture.jpg')
  return apiPut(address(userId), form)
}

/** Removes the picture and returns the updated account. */
export function removePicture(userId) {
  return apiDelete(address(userId))
}
