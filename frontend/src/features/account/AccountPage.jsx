import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { toApiError } from '../../api/errors'
import { useAuth } from '../../auth/useAuth'
import { LanguageSelect } from '../../components/layout/LanguageSelect'
import { PageHeader } from '../../components/layout/PageHeader'
import { PictureEditor } from '../../components/layout/PictureEditor'
import { useRoleLine } from '../../components/layout/useRoleLine'
import { useToast } from '../../components/toast/useToast'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Select'
import { TextField } from '../../components/ui/TextField'
import { t } from '../../i18n/i18n'
import { ChangeEmailDialog } from './ChangeEmailDialog'
import { ChangeUsernameDialog } from './ChangeUsernameDialog'
import { RoleRequestPanel } from './RoleRequestPanel'
import { chooseTheme, useChosenTheme } from '../../theme/theme'

function Section({ title, description, children }) {
  return (
    <section className="rounded-xl border border-line bg-card p-5 sm:p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}

function Fact({ label, children }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5 flex flex-wrap items-center gap-2 text-sm font-medium break-all">{children}</dd>
    </div>
  )
}

function NameForm() {
  const { user, updateProfile } = useAuth()
  const { success } = useToast()
  const [failure, setFailure] = useState(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ defaultValues: { fullName: user.fullName ?? '' } })

  const onSubmit = handleSubmit(async ({ fullName }) => {
    setFailure(null)
    try {
      const saved = await updateProfile(fullName)
      reset({ fullName: saved.fullName ?? '' })
      success(t('Your profile has been saved.'))
    } catch (error) {
      setFailure(toApiError(error).message)
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {failure && <Alert tone="error">{failure}</Alert>}
      <TextField
        label={t('Full name')}
        autoComplete="name"
        hint={t('Shown in the menu at the top. Leave it empty to show your username.')}
        error={errors.fullName?.message}
        {...register('fullName', { maxLength: { value: 150, message: t('Use at most 150 characters.') } })}
      />
      <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
        {t('Save changes')}
      </Button>
    </form>
  )
}

/** /account: the logged-in user's own profile settings. Every role has this page; it needs no permission. */
export function AccountPage() {
  const { user, refreshUser } = useAuth()
  const roleLine = useRoleLine(user)
  const theme = useChosenTheme()
  const { success } = useToast()
  const [dialog, setDialog] = useState(null) // 'username' | 'email'
  const [emailNotice, setEmailNotice] = useState(null)
  const isLinkedFarmer = user.farmerId !== null

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={t('Profile settings')}
        description={t('Your picture, name, password, language and colours.')}
      />
      <div className="space-y-6">
        <Section title={t('Your profile')}>
          <PictureEditor name={user.fullName ?? user.username} pictureId={user.pictureId} onSaved={refreshUser}>
            <p className="truncate text-lg font-semibold">{user.fullName ?? user.username}</p>
            <p className="text-sm text-muted">{roleLine}</p>
          </PictureEditor>
          {isLinkedFarmer ? (
            <p className="text-sm">
              {t('Your name comes from your farmer record. If it is wrong, ask the Union Registrar to correct it.')}{' '}
              <Link to="/my/profile" className="font-semibold text-link underline underline-offset-2">
                {t('Open my farmer record')}
              </Link>
            </p>
          ) : (
            <NameForm />
          )}
          <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
            <Fact label={t('Username')}>{user.username}</Fact>
            <Fact label={t('Email address')}>
              {user.email ?? '—'}
              {user.email &&
                (user.emailVerified ? (
                  <Badge tone="success">{t('Email verified')}</Badge>
                ) : (
                  <Badge tone="warning">{t('Email not verified')}</Badge>
                ))}
            </Fact>
          </dl>
          {emailNotice && (
            <div className="mt-4">
              <Alert tone="success">{emailNotice}</Alert>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setDialog('username')}>
              {t('Change username')}
            </Button>
            <Button variant="secondary" onClick={() => setDialog('email')}>
              {t('Change email address')}
            </Button>
          </div>
          {dialog === 'username' && (
            <ChangeUsernameDialog
              onClose={() => setDialog(null)}
              onChanged={async ({ username }) => {
                await refreshUser()
                setDialog(null)
                success(t('Your username is now {username}.', { username }))
              }}
            />
          )}
          {dialog === 'email' && (
            <ChangeEmailDialog
              onClose={() => setDialog(null)}
              onSent={(message) => {
                setDialog(null)
                setEmailNotice(message)
              }}
            />
          )}
        </Section>

        <Section
          title={t('Your role')}
          description={t('Your role decides what you can do: {role}. An administrator must approve another one.', {
            role: roleLine,
          })}
        >
          <RoleRequestPanel />
        </Section>

        <Section title={t('Password')} description={t('Use a password that you do not use anywhere else.')}>
          <Link
            to="/change-password"
            className="inline-flex min-h-11 items-center rounded-lg border border-line bg-card px-4 text-sm font-semibold hover:border-ink focus-visible:outline-2 focus-visible:outline-ink"
          >
            {t('Change password')}
          </Link>
        </Section>

        <Section title={t('Language and colours')} description={t('Remembered in this browser only.')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p aria-hidden="true" className="mb-1 text-sm font-medium">
                {t('Language')}
              </p>
              <LanguageSelect className="flex min-h-11 items-center gap-2 rounded-lg border border-edge bg-field px-3 text-sm has-focus-visible:border-link has-focus-visible:ring-2 has-focus-visible:ring-wash-edge" />
            </div>
            <Select label={t('Colours')} value={theme} onChange={(event) => chooseTheme(event.target.value)}>
              <option value="device">{t('Same as this device')}</option>
              <option value="light">{t('Light')}</option>
              <option value="dark">{t('Dark')}</option>
            </Select>
          </div>
        </Section>
      </div>
    </div>
  )
}
