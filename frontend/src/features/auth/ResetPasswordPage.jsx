import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router'
import { resetPassword } from '../../api/auth'
import { toApiError } from '../../api/errors'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { PasswordField } from '../../components/ui/PasswordField'
import { AuthLayout } from './AuthLayout'
import { t } from '../../i18n/i18n'

const LINK = 'inline-block text-sm font-semibold text-link hover:underline'

/** /reset-password?token=...: step 2 of a forgotten password, opened by the link in the email. */
export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''
  const [failure, setFailure] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { newPassword: '', confirmPassword: '' } })

  const onSubmit = handleSubmit(async ({ newPassword }) => {
    setFailure(null)
    try {
      setConfirmation(await resetPassword(token, newPassword))
    } catch (error) {
      const apiError = toApiError(error)
      for (const issue of apiError.fieldErrors) {
        if (issue.field === 'newPassword') setError('newPassword', { message: issue.message })
      }
      setFailure(apiError)
    }
  })

  if (token === '') {
    return (
      <AuthLayout title={t('Choose a new password')}>
        <div className="space-y-4">
          <Alert tone="error">{t('This link is incomplete. Open the link exactly as it appears in the email.')}</Alert>
          <Link to="/forgot-password" className={LINK}>
            {t('Ask for a new link')}
          </Link>
        </div>
      </AuthLayout>
    )
  }

  if (confirmation) {
    return (
      <AuthLayout title={t('Your password is changed')}>
        <div className="space-y-4">
          <Alert tone="success">{confirmation}</Alert>
          <Link to="/login" className={LINK}>
            {t('Go to log in')}
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title={t('Choose a new password')}
      intro={t('Then log in with it. The link from your email works once.')}
    >
      <div className="space-y-4">
        {failure && <Alert tone="error">{failure.message}</Alert>}
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <PasswordField
            label={t('New password')}
            autoComplete="new-password"
            autoFocus
            hint={t('12 to 72 characters, without your username in it.')}
            error={errors.newPassword?.message}
            {...register('newPassword', {
              required: t('Enter a new password.'),
              minLength: { value: 12, message: t('Use at least 12 characters.') },
              maxLength: { value: 72, message: t('Use at most 72 characters.') },
            })}
          />
          <PasswordField
            label={t('Confirm new password')}
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: t('Type the new password again.'),
              validate: (value) => value === getValues('newPassword') || t('The two new passwords do not match.'),
            })}
          />
          <Button type="submit" fullWidth loading={isSubmitting}>
            {t('Save new password')}
          </Button>
        </form>
        <Link to="/forgot-password" className={LINK}>
          {t('Ask for a new link')}
        </Link>
      </div>
    </AuthLayout>
  )
}
