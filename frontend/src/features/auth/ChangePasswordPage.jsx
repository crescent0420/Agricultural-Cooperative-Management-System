import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toApiError } from '../../api/errors'
import { useAuth } from '../../auth/useAuth'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { PasswordField } from '../../components/ui/PasswordField'
import { AuthLayout } from './AuthLayout'
import { t } from '../../i18n/i18n'

/**
 * FR-AUTH-02 (forced, after a one-time password) and FR-AUTH-03 (voluntary).
 * The backend rules: new password 12-72 characters and different from the current one.
 */
export function ChangePasswordPage() {
  const { user, changePassword, logout } = useAuth()
  const navigate = useNavigate()
  const forced = user?.mustChangePassword ?? false
  const [failure, setFailure] = useState(null)
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } })

  const onSubmit = handleSubmit(async ({ currentPassword, newPassword }) => {
    setFailure(null)
    try {
      await changePassword(currentPassword, newPassword)
      navigate('/', { replace: true, state: { notice: t('Your password has been changed.') } })
    } catch (error) {
      const apiError = toApiError(error)
      for (const issue of apiError.fieldErrors) {
        if (issue.field === 'currentPassword' || issue.field === 'newPassword') {
          setError(issue.field, { message: issue.message })
        }
      }
      setFailure(apiError)
    }
  })

  return (
    <AuthLayout
      title={forced ? t('Choose your own password') : t('Change password')}
      intro={
        forced
          ? t('You logged in with a one-time password. Choose your own password to continue.')
          : t('Enter your current password and the new one.')
      }
    >
      <div className="space-y-4">
        {failure && <Alert tone="error">{failure.message}</Alert>}
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <PasswordField
            label={forced ? t('One-time password') : t('Current password')}
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            {...register('currentPassword', { required: t('Enter your current password.') })}
          />
          <PasswordField
            label={t('New password')}
            autoComplete="new-password"
            hint={t('12 to 72 characters, different from the current password.')}
            error={errors.newPassword?.message}
            {...register('newPassword', {
              required: t('Enter a new password.'),
              minLength: { value: 12, message: t('Use at least 12 characters.') },
              maxLength: { value: 72, message: t('Use at most 72 characters.') },
              validate: (value) =>
                value !== getValues('currentPassword') || t('The new password must differ from the current one.'),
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
        {forced ? (
          <Button variant="link" onClick={logout}>
            {t('Log out instead')}
          </Button>
        ) : (
          <Link to="/" className="text-sm font-semibold text-link hover:underline">
            {t('Cancel')}
          </Link>
        )}
      </div>
    </AuthLayout>
  )
}
