import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toApiError } from '../../api/errors'
import { askForRole, cancelMyRoleRequest, getMyRoleRequest } from '../../api/roleRequests'
import { useAuth } from '../../auth/useAuth'
import { useToast } from '../../components/toast/useToast'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Dialog } from '../../components/ui/Dialog'
import { TextArea } from '../../components/ui/TextArea'
import { t } from '../../i18n/i18n'
import { formatDateTime } from '../../utils/format'
import { applyFieldErrors } from '../../utils/formErrors'
import { AccountRoleFields } from '../admin/AccountRoleFields'
import { roleWithDistrict, scopeFields } from '../admin/accountRules'

const QUERY_KEY = ['role-requests', 'mine']

/** The user's newest role request with its decision, and the buttons to ask for a role or to cancel. */
export function RoleRequestPanel() {
  const { user, refreshUser } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const latest = useQuery({ queryKey: QUERY_KEY, queryFn: getMyRoleRequest })
  const [dialog, setDialog] = useState(null) // 'ask' | 'cancel'
  const [cancelling, setCancelling] = useState(false)
  const [failure, setFailure] = useState(null)
  const request = latest.data
  const pending = request?.status === 'PENDING'

  // Approved while this page was open or since the last login: the menu must show the pages of the new role.
  const approvedRole = request?.status === 'APPROVED' ? request.requestedRole : null
  useEffect(() => {
    if (approvedRole && approvedRole !== user.role) refreshUser().catch(() => {})
    // Once per approval: an administrator may have given yet another role afterwards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.id, approvedRole])

  const close = () => {
    setDialog(null)
    setFailure(null)
  }
  const cancel = async () => {
    setCancelling(true)
    setFailure(null)
    try {
      queryClient.setQueryData(QUERY_KEY, await cancelMyRoleRequest())
      close()
      toast.success(t('Your request has been cancelled.'))
    } catch (error) {
      setFailure(toApiError(error).message)
      latest.refetch() // it may have been decided in the meantime
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="space-y-4">
      {latest.error && <Alert tone="error">{latest.error.message}</Alert>}
      {pending && (
        <Alert tone="info">
          <p>
            {t('You asked for the role {role} on {date}. An administrator will decide.', {
              role: roleWithDistrict(request),
              date: formatDateTime(request.createdAt),
            })}
          </p>
          <p className="mt-1 break-words">{t('Your reason: {reason}', { reason: request.reason })}</p>
        </Alert>
      )}
      {request?.status === 'APPROVED' && (
        <Alert tone="success">
          {t('Your request for the role {role} was approved on {date}.', {
            role: roleWithDistrict(request),
            date: formatDateTime(request.decidedAt),
          })}
        </Alert>
      )}
      {request?.status === 'DENIED' && (
        <Alert tone="warning">
          <p>
            {t('Your request for the role {role} was denied on {date}.', {
              role: roleWithDistrict(request),
              date: formatDateTime(request.decidedAt),
            })}
          </p>
          <p className="mt-1 break-words">
            {t("The administrator's reason: {reason}", { reason: request.denialReason })}
          </p>
        </Alert>
      )}
      {pending ? (
        <Button variant="secondary" onClick={() => setDialog('cancel')}>
          {t('Cancel the request')}
        </Button>
      ) : (
        <Button variant="secondary" onClick={() => setDialog('ask')} disabled={latest.isPending}>
          {t('Ask for another role')}
        </Button>
      )}

      {dialog === 'ask' && (
        <AskForRoleDialog
          onClose={close}
          onAsked={(saved) => {
            queryClient.setQueryData(QUERY_KEY, saved)
            close()
            toast.success(t('Your request has been sent to the administrators.'))
          }}
        />
      )}
      <ConfirmDialog
        open={dialog === 'cancel'}
        title={t('Cancel the request?')}
        confirmLabel={t('Cancel the request')}
        busy={cancelling}
        onCancel={close}
        onConfirm={cancel}
      >
        {failure && (
          <div className="mb-3">
            <Alert tone="error">{failure}</Alert>
          </div>
        )}
        {t('Administrators will no longer see it. You can ask again later.')}
      </ConfirmDialog>
    </div>
  )
}

function AskForRoleDialog({ onClose, onAsked }) {
  const [failure, setFailure] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { role: '', districtId: '', reason: '' } })

  const submit = handleSubmit(async ({ role, districtId, reason }) => {
    setFailure(null)
    try {
      const { districtId: district } = scopeFields(role, districtId, null)
      onAsked(await askForRole({ role, districtId: district, reason: reason.trim() }))
    } catch (error) {
      const apiError = toApiError(error)
      if (!applyFieldErrors(apiError, setError, ['role', 'districtId', 'reason'])) setFailure(apiError)
    }
  })

  return (
    <Dialog
      open
      title={t('Ask for another role')}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {t('Cancel')}
          </Button>
          <Button onClick={submit} loading={isSubmitting}>
            {t('Send the request')}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {failure && <Alert tone="error">{failure.message}</Alert>}
        <AccountRoleFields register={register} control={control} errors={errors} withFarmer={false} />
        <TextArea
          label={t('Reason')}
          maxLength={500}
          hint={t('Tell the administrators why you need this role. At most 500 characters.')}
          error={errors.reason?.message}
          {...register('reason', {
            validate: (value) => value.trim().length > 0 || t('Give the reason.'),
            maxLength: { value: 500, message: t('Use at most 500 characters.') },
          })}
        />
      </form>
    </Dialog>
  )
}
