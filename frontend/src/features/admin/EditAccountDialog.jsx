import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toApiError } from '../../api/errors'
import { updateUser } from '../../api/users'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { TextField } from '../../components/ui/TextField'
import { t } from '../../i18n/i18n'
import { applyFieldErrors } from '../../utils/formErrors'
import { conflictField, EMAIL_RULES, USERNAME_RULES } from './accountRules'

/** What the backend does after saving (AccountOnboardingService.announceNewDetails). */
function consequence(user) {
  if (!user.enabled) {
    return t('This account is disabled, so no email is sent. After enabling it, use "Reset password".')
  }
  return user.mustChangePassword
    ? t('The user is told about the change by email. A new address also gets a new one-time password.')
    : t('The user is told about the change by email. The password stays the same.')
}

/** Correct an account's username or email address. One's own email address can only be read here. */
export function EditAccountDialog({ user, own, onClose, onChanged }) {
  const [failure, setFailure] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { username: user.username, email: user.email ?? '' } })

  const submit = handleSubmit(async ({ username, email }) => {
    setFailure(null)
    try {
      await onChanged(await updateUser(user.id, { username, email: email.trim() }))
    } catch (error) {
      const apiError = toApiError(error)
      const field = conflictField(apiError)
      if (field) setError(field, { message: apiError.message })
      else if (!applyFieldErrors(apiError, setError, ['username', 'email'])) setFailure(apiError)
    }
  })

  return (
    <Dialog
      open
      title={t('Edit account')}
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
          label={t('Username')}
          autoComplete="off"
          hint={t('Lowercase letters, digits, dot, underscore or hyphen.')}
          error={errors.username?.message}
          {...register('username', USERNAME_RULES)}
        />
        <TextField
          label={t('Email')}
          type="email"
          autoComplete="off"
          readOnly={own}
          hint={
            own
              ? t('Only another administrator can change your own email address.')
              : t('A new address must be confirmed before the next login.')
          }
          error={errors.email?.message}
          {...register('email', EMAIL_RULES)}
        />
        <p className="text-sm text-muted">{consequence(user)}</p>
        {/* The Save button stands outside this form; Enter needs a submit button inside it. */}
        <button type="submit" hidden />
      </form>
    </Dialog>
  )
}
