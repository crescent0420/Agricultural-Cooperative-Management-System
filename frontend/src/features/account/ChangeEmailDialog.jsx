import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { requestEmailChange } from '../../api/auth'
import { toApiError } from '../../api/errors'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { PasswordField } from '../../components/ui/PasswordField'
import { TextField } from '../../components/ui/TextField'
import { t } from '../../i18n/i18n'
import { applyFieldErrors } from '../../utils/formErrors'
import { EMAIL_RULES } from '../admin/accountRules'

/** Ask for another email address. The account keeps the present one until the link in the new inbox is opened. */
export function ChangeEmailDialog({ onClose, onSent }) {
  const [failure, setFailure] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { newEmail: '', currentPassword: '' } })

  const submit = handleSubmit(async ({ newEmail, currentPassword }) => {
    setFailure(null)
    try {
      onSent(await requestEmailChange(newEmail.trim(), currentPassword))
    } catch (error) {
      const apiError = toApiError(error)
      if (!applyFieldErrors(apiError, setError, ['newEmail', 'currentPassword'])) setFailure(apiError)
    }
  })

  return (
    <Dialog
      open
      title={t('Change email address')}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {t('Cancel')}
          </Button>
          <Button onClick={submit} loading={isSubmitting}>
            {t('Send the link')}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {failure && <Alert tone="error">{failure.message}</Alert>}
        <TextField
          label={t('New email address')}
          type="email"
          autoComplete="email"
          hint={t('We send a link to this address. Your email address changes when you open it.')}
          error={errors.newEmail?.message}
          {...register('newEmail', EMAIL_RULES)}
        />
        <PasswordField
          label={t('Current password')}
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register('currentPassword', { required: t('Enter your current password.') })}
        />
        {/* The Send button stands outside this form; Enter needs a submit button inside it. */}
        <button type="submit" hidden />
      </form>
    </Dialog>
  )
}
