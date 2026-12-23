import { useQuery } from '@tanstack/react-query'
import { getPicture } from '../../api/pictures'

const asDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })

/**
 * The address of an account's picture for an <img>, or null while there is none (then the initials show).
 * A picture never changes under the same pictureId, so it is loaded once.
 * @param {number | null | undefined} pictureId
 * @param {number | null} userId  null = the logged-in user's own picture.
 */
export function usePicture(pictureId, userId = null) {
  const { data } = useQuery({
    queryKey: ['picture', pictureId],
    queryFn: async () => asDataUrl(await getPicture(userId)),
    enabled: pictureId != null,
    staleTime: Infinity,
  })
  return pictureId == null ? null : (data ?? null)
}
