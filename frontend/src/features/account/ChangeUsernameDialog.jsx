import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { changeUsername } from '../../api/auth'
import { toApiError } from '../../api/errors'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { PasswordField } from '../../components/ui/PasswordField'
import { TextField } from '../../components/ui/TextField'
import { t } from '../../i18n/i18n'
import { applyFieldErrors } from '../../utils/formErrors'
import { USERNAME_RULES } from '../admin/accountRules'

/** Choose another username. The open session goes on; the next login needs the new one. */
export function ChangeUsernameDialog({ onClose, onChanged }) {
  const [failure, setFailure] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { username: '', currentPassword: '' } })

  const submit = handleSubmit(async ({ username, currentPassword }) => {
    setFailure(null)
    try {
      await onChanged(await changeUsername(username, currentPassword))
    } catch (error) {
      const apiError = toApiError(error)
      if (!applyFieldErrors(apiError, setError, ['username', 'currentPassword'])) setFailure(apiError)
    }
  })

  return (
    <Dialog
      open
      title={t('Change username')}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {t('Cancel')}
          </Button>
          <Button onClick={submit} loading={isSubmitting}>
            {t('Save')}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {failure && <Alert tone="error">{failure.message}</Alert>}
        <TextField
          label={t('New username')}
          autoComplete="off"
          hint={t('You need it the next time you log in. Lowercase letters, digits, dot, underscore or hyphen.')}
          error={errors.username?.message}
          {...register('username', USERNAME_RULES)}
        />
        <PasswordField
          label={t('Current password')}
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register('currentPassword', { required: t('Enter your current password.') })}
        />
        {/* The Save button stands outside this form; Enter needs a submit button inside it. */}
        <button type="submit" hidden />
      </form>
    </Dialog>
  )
}
