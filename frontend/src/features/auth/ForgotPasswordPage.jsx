import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { forgotPassword } from '../../api/auth'
import { toApiError } from '../../api/errors'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/TextField'
import { AuthLayout } from './AuthLayout'
import { t } from '../../i18n/i18n'

/** Step 1 of a forgotten password: ask for the email with the reset link. */
export function ForgotPasswordPage() {
  const [failure, setFailure] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '' } })

  const onSubmit = handleSubmit(async ({ email }) => {
    setFailure(null)
    try {
      setConfirmation(await forgotPassword(email.trim()))
    } catch (error) {
      const apiError = toApiError(error)
      for (const issue of apiError.fieldErrors) {
        if (issue.field === 'email') setError('email', { message: issue.message })
      }
      setFailure(apiError)
    }
  })

  if (confirmation) {
    return (
      <AuthLayout title={t('Check your email')}>
        <div className="space-y-4">
          <Alert tone="success">{confirmation}</Alert>
          <p className="text-sm text-muted">
            {t(
              'The link works once, for 30 minutes. Nothing after a few minutes? Look in your spam folder, or ask your system administrator.',
            )}
          </p>
          <Link to="/login" className="inline-block text-sm font-semibold text-link hover:underline">
            {t('Back to log in')}
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title={t('Forgot your password?')}
      intro={t('Enter the email address of your account. We send you a link to choose a new password.')}
    >
      <div className="space-y-4">
        {failure && <Alert tone="error">{failure.message}</Alert>}
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <TextField
            label={t('Email address')}
            type="email"
            autoComplete="email"
            autoFocus
            error={errors.email?.message}
            {...register('email', {
              required: t('Enter your email address.'),
              maxLength: { value: 254, message: t('This email address is too long.') },
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t('Enter a valid email address.') },
            })}
          />
          <Button type="submit" fullWidth loading={isSubmitting}>
            {t('Send the link')}
          </Button>
        </form>
        <Link to="/login" className="inline-block text-sm font-semibold text-link hover:underline">
          {t('Back to log in')}
        </Link>
      </div>
    </AuthLayout>
  )
}
