import { useRef, useState } from 'react'
import { toApiError } from '../../api/errors'
import { removePicture, savePicture } from '../../api/pictures'
import { t } from '../../i18n/i18n'
import { squarePicture } from '../../utils/squarePicture'
import { useToast } from '../toast/useToast'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Avatar } from './Avatar'
import { usePicture } from './usePicture'

/**
 * An account's picture with buttons to change and remove it; the children stand beside it.
 * @param {object} props
 * @param {string} props.name  For the initials when there is no picture.
 * @param {number | null} props.pictureId
 * @param {number | null} [props.userId]  null = the logged-in user's own picture.
 * @param {(account: object) => unknown} props.onSaved  Receives the updated account.
 */
export function PictureEditor({ name, pictureId, userId = null, onSaved, children }) {
  const { success } = useToast()
  const picture = usePicture(pictureId, userId)
  const chooser = useRef(null)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState(null)

  const run = async (action, message) => {
    setBusy(true)
    setFailure(null)
    try {
      await onSaved(await action())
      success(message)
    } catch (error) {
      setFailure(toApiError(error).message)
    } finally {
      setBusy(false)
    }
  }

  const onChoose = async (event) => {
    const file = event.target.files[0]
    event.target.value = '' // choosing the same file again must count as a choice
    if (!file) return
    let small
    try {
      small = await squarePicture(file)
    } catch {
      setFailure(t('This file could not be opened as a picture. Choose a JPEG or PNG picture.'))
      return
    }
    await run(() => savePicture(userId, small), t('The profile picture has been saved.'))
  }

  return (
    <div className="mb-6">
      <div className="flex items-center gap-4">
        <Avatar name={name} picture={picture} className="size-20 text-2xl" />
        <div className="min-w-0">
          {children}
          <div className="mt-2 flex flex-wrap gap-x-4">
            <input
              ref={chooser}
              type="file"
              accept="image/*"
              aria-label={t('Profile picture')}
              onChange={onChoose}
              className="hidden"
            />
            <Button
              variant="link"
              className="min-h-11 lg:min-h-8"
              loading={busy}
              onClick={() => chooser.current.click()}
            >
              {pictureId == null ? t('Add a picture') : t('Change picture')}
            </Button>
            {pictureId != null && (
              <Button
                variant="link"
                className="min-h-11 lg:min-h-8"
                disabled={busy}
                onClick={() => run(() => removePicture(userId), t('The profile picture has been removed.'))}
              >
                {t('Remove picture')}
              </Button>
            )}
          </div>
        </div>
      </div>
      {failure && (
        <div className="mt-3">
          <Alert tone="error">{failure}</Alert>
        </div>
      )}
    </div>
  )
}
