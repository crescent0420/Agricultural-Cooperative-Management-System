import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { toApiError } from '../../api/errors'
import { getUser, resetUserPassword, setUserEnabled } from '../../api/users'
import { useAuth } from '../../auth/useAuth'
import { PageHeader } from '../../components/layout/PageHeader'
import { PictureEditor } from '../../components/layout/PictureEditor'
import { useToast } from '../../components/toast/useToast'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { PageSpinner } from '../../components/ui/Spinner'
import { ROLE_LABELS } from '../../types/auth'
import { formatDateTime } from '../../utils/format'
import { useDistrictOptions } from '../reference/useReferenceOptions'
import { AccountBadges, FarmerLink } from './AccountBadges'
import { ChangeRoleDialog } from './ChangeRoleDialog'
import { EditAccountDialog } from './EditAccountDialog'
import { t, tx } from '../../i18n/i18n'

// Project rule: the buttons stay; trying them on one's own account shows why, in yellow (the backend says 409).
const ownRole = () => t('You cannot change your own role.')
const ownDisable = () => t('You cannot disable your own account.')

/** /admin/users/:id: one account and what the administrator can do with it (FR-ADM-03, 04, 05). */
export function UserPage() {
  const id = Number(useParams().id)
  const { user: me, refreshUser } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const districts = useDistrictOptions()
  const account = useQuery({ queryKey: ['users', 'one', id], queryFn: () => getUser(id) })
  const [dialog, setDialog] = useState(null) // 'edit' | 'role' | 'enabled' | 'reset'
  const [warning, setWarning] = useState(null)
  const [failure, setFailure] = useState(null)
  const [busy, setBusy] = useState(false)

  if (account.isPending) return <PageSpinner label={t('Loading the account')} />
  if (account.error) return <Alert tone="error">{account.error.message}</Alert>

  const user = account.data
  const own = me?.id === user.id
  const unlinkedFarmer = user.role === 'FARMER' && user.farmerId == null
  const roleLabel = unlinkedFarmer ? t('Link to a farmer record') : t('Change role')
  const districtName =
    user.districtId == null
      ? '—'
      : (districts.data?.content.find((d) => d.id === user.districtId)?.name ?? `#${user.districtId}`)

  const saved = async (updated, message) => {
    queryClient.setQueryData(['users', 'one', id], updated)
    await queryClient.invalidateQueries({ queryKey: ['users'], exact: false, refetchType: 'none' })
    if (own) await refreshUser() // the menu at the top shows the same name and picture
    setDialog(null)
    if (message) toast.success(message)
  }
  const open = (name) => {
    setFailure(null)
    setWarning(null)
    if (name === 'role' && own) return setWarning(ownRole())
    if (name === 'enabled' && own && user.enabled) return setWarning(ownDisable())
    setDialog(name)
  }
  const run = async (action) => {
    setBusy(true)
    setFailure(null)
    try {
      await action()
    } catch (error) {
      setFailure(toApiError(error))
    } finally {
      setBusy(false)
    }
  }
  const closeDialog = () => {
    setDialog(null)
    setFailure(null)
  }

  return (
    <>
      <Link to="/admin/users" className="mb-3 inline-block text-sm font-semibold text-link hover:underline">
        {t('← Users')}
      </Link>
      <PageHeader title={user.username} description={own ? t('This is your own account.') : undefined} />
      {unlinkedFarmer && (
        <div className="mb-4">
          <Alert tone="info">
            {tx(
              'This farmer account is not linked to a farmer record yet, so the farmer cannot use the system. Use {button}.',
              { button: <strong>{t('Link to a farmer record')}</strong> },
            )}
          </Alert>
        </div>
      )}
      <section className="mb-4 rounded-xl border border-line bg-card shadow-xs p-6">
        <PictureEditor
          name={user.username}
          pictureId={user.pictureId}
          userId={user.id}
          onSaved={(updated) => saved(updated)}
        >
          <p className="truncate text-lg font-semibold">{user.username}</p>
        </PictureEditor>
        <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <Detail label={t('Email')}>{user.email ?? '—'}</Detail>
          <Detail label={t('Role')}>{ROLE_LABELS[user.role] ?? user.role}</Detail>
          <Detail label={t('District')}>{districtName}</Detail>
          <Detail label={t('Farmer record')}>
            <FarmerLink user={user} />
          </Detail>
          <Detail label={t('Account')}>
            <AccountBadges user={user} />
          </Detail>
          <Detail label={t('Password')}>
            {user.mustChangePassword ? t('One-time password, not changed yet') : t('Set by the user')}
          </Detail>
          <Detail label={t('Created')}>{formatDateTime(user.createdAt)}</Detail>
          <Detail label={t('Last changed')}>{formatDateTime(user.updatedAt)}</Detail>
        </dl>
      </section>
      {warning && (
        <div className="mb-3">
          <Alert tone="warning">{warning}</Alert>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => open('role')}>{roleLabel}</Button>
        <Button variant="secondary" onClick={() => open('edit')}>
          {t('Edit account')}
        </Button>
        <Button variant="secondary" onClick={() => open('enabled')}>
          {user.enabled ? t('Disable account') : t('Enable account')}
        </Button>
        <Button variant="secondary" onClick={() => open('reset')}>
          {t('Reset password')}
        </Button>
      </div>

      {dialog === 'edit' && (
        <EditAccountDialog
          user={user}
          own={own}
          onClose={closeDialog}
          onChanged={(updated) =>
            saved(
              updated,
              updated.email !== user.email && updated.enabled
                ? t('Saved. A link to confirm the new address was emailed to {email}.', { email: updated.email })
                : t('The account has been saved.'),
            )
          }
        />
      )}
      {dialog === 'role' && (
        <ChangeRoleDialog
          user={user}
          title={roleLabel}
          onClose={closeDialog}
          onChanged={(updated) =>
            saved(
              updated,
              unlinkedFarmer && updated.farmerId != null
                ? t('{username} is now linked to Farmer #{farmerId}', {
                    username: updated.username,
                    farmerId: updated.farmerId,
                  })
                : t('{username} is now {role}', {
                    username: updated.username,
                    role: ROLE_LABELS[updated.role],
                  }),
            )
          }
        />
      )}
      <ConfirmDialog
        open={dialog === 'enabled'}
        title={
          user.enabled
            ? t('Disable {username}?', { username: user.username })
            : t('Enable {username}?', { username: user.username })
        }
        confirmLabel={user.enabled ? t('Disable') : t('Enable')}
        busy={busy}
        onCancel={closeDialog}
        onConfirm={() =>
          run(async () => {
            const updated = await setUserEnabled(user.id, !user.enabled)
            await saved(updated, `${updated.username} ${updated.enabled ? 'enabled' : 'disabled'}`)
          })
        }
      >
        {failure && (
          <div className="mb-3">
            <Alert tone="error">{failure.message}</Alert>
          </div>
        )}
        {user.enabled
          ? t(
              '{username} will be refused from their next request and cannot log in until the account is enabled again. Nothing they recorded is deleted.',
              { username: user.username },
            )
          : t('{username} will be able to log in again.', { username: user.username })}
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === 'reset'}
        title={t("Reset {username}'s password?", { username: user.username })}
        confirmLabel={t('Email a new password')}
        busy={busy}
        onCancel={closeDialog}
        onConfirm={() =>
          run(async () => {
            const message = await resetUserPassword(user.id)
            await account.refetch()
            setDialog(null)
            toast.success(message)
          })
        }
      >
        {failure && (
          <div className="mb-3">
            <Alert tone="error">{failure.message}</Alert>
          </div>
        )}
        {t(
          'A new one-time password is emailed to {email}. The current password stops working, and the user must choose a new one at the next login.',
          {
            email: user.email ?? t('the user'),
          },
        )}
      </ConfirmDialog>
    </>
  )
}

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="mt-0.5 text-ink">{children}</dd>
    </div>
  )
}
