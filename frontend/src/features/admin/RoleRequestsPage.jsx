import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { toApiError } from '../../api/errors'
import { approveRoleRequest, denyRoleRequest, listRoleRequests } from '../../api/roleRequests'
import { useAuth } from '../../auth/useAuth'
import { PageHeader } from '../../components/layout/PageHeader'
import { useToast } from '../../components/toast/useToast'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/ui/DataTable'
import { Dialog } from '../../components/ui/Dialog'
import { Pagination } from '../../components/ui/Pagination'
import { Select } from '../../components/ui/Select'
import { usePagedList } from '../../hooks/usePagedList'
import { t } from '../../i18n/i18n'
import { ROLE_LABELS } from '../../types/auth'
import { formatDateTime } from '../../utils/format'
import { ReasonDialog } from '../results/ReasonDialog'
import { AccountRoleFields } from './AccountRoleFields'
import { conflictField, roleWithDistrict, scopeFields } from './accountRules'

const SORTABLE = ['id', 'createdAt']
const STATUS = {
  PENDING: { tone: 'warning', label: () => t('Waiting') },
  APPROVED: { tone: 'success', label: () => t('Approved') },
  DENIED: { tone: 'danger', label: () => t('Denied') },
  CANCELLED: { tone: 'neutral', label: () => t('Cancelled by the user') },
}

/** /admin/role-requests: users who ask for another role; approve, or deny with a reason (BR-32). */
export function RoleRequestsPage() {
  const { user: me } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const list = usePagedList({ sortBy: 'createdAt', direction: 'desc' }, SORTABLE)
  // Without a choice in the address the page shows what there is to do.
  const chosen = list.filter('status') || 'PENDING'
  const params = { ...list.params, ...(chosen === 'ALL' ? {} : { status: chosen }) }
  const requests = useQuery({
    queryKey: ['role-requests', params],
    queryFn: () => listRoleRequests(params),
    placeholderData: keepPreviousData,
  })
  const [dialog, setDialog] = useState(null) // { action: 'approve' | 'deny', request }

  const decided = async (message) => {
    setDialog(null)
    toast.success(message)
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['role-requests'] }),
      queryClient.invalidateQueries({ queryKey: ['users'] }),
    ])
  }

  return (
    <>
      <PageHeader
        title={t('Role requests')}
        description={t('Users who ask for another role. They see your decision, and get it by email.')}
      />
      <div className="mb-4 filter-grid gap-3 rounded-xl border border-line bg-card shadow-xs p-4">
        <Select label={t('Status')} value={chosen} onChange={(event) => list.setFilter('status', event.target.value)}>
          {Object.entries(STATUS).map(([code, { label }]) => (
            <option key={code} value={code}>
              {label()}
            </option>
          ))}
          <option value="ALL">{t('All requests')}</option>
        </Select>
      </div>
      <DataTable
        caption={t('Role requests')}
        columns={[
          {
            header: t('User'),
            cell: (r) => (
              <>
                <Link to={`/admin/users/${r.userId}`} className="font-medium text-link hover:underline">
                  {r.username}
                </Link>
                {r.fullName && <span className="block text-xs text-muted">{r.fullName}</span>}
              </>
            ),
          },
          { header: t('Role when asking'), cell: (r) => ROLE_LABELS[r.previousRole] },
          { header: t('Asks for'), cell: (r) => roleWithDistrict(r) },
          { header: t('Reason'), cell: (r) => <p className="max-w-72 min-w-40 break-words">{r.reason}</p> },
          {
            header: t('When'),
            sortField: 'createdAt',
            cell: (r) => <span className="whitespace-nowrap">{formatDateTime(r.createdAt)}</span>,
          },
          {
            header: t('Decision'),
            cell: (r) =>
              r.status === 'PENDING' ? (
                r.userId === me.id ? (
                  <p className="max-w-56 min-w-40 text-muted">
                    {t('Your own request: another administrator must decide.')}
                  </p>
                ) : (
                  <div className="flex gap-2">
                    <Button onClick={() => setDialog({ action: 'approve', request: r })}>{t('Approve')}</Button>
                    <Button variant="secondary" onClick={() => setDialog({ action: 'deny', request: r })}>
                      {t('Deny')}
                    </Button>
                  </div>
                )
              ) : (
                <div className="max-w-72 min-w-40 space-y-1">
                  <Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label()}</Badge>
                  {r.decidedBy && (
                    <p className="text-xs text-muted">
                      {r.decidedBy} · {formatDateTime(r.decidedAt)}
                    </p>
                  )}
                  {r.denialReason && <p className="break-words">{r.denialReason}</p>}
                </div>
              ),
          },
        ]}
        rows={requests.data?.content}
        rowKey={(r) => r.id}
        loading={requests.isPending}
        error={requests.error}
        emptyMessage={chosen === 'PENDING' ? t('No request waits for a decision.') : t('There are no such requests.')}
        sort={list.params}
        onSort={list.toggleSort}
      />
      <Pagination page={requests.data} onPage={list.setPage} onSize={list.setSize} />

      {dialog?.action === 'approve' && (
        <ApproveDialog
          request={dialog.request}
          onClose={() => setDialog(null)}
          onApproved={(saved) =>
            decided(
              t('{username} is now {role}', {
                username: saved.username,
                role: ROLE_LABELS[saved.requestedRole],
              }),
            )
          }
        />
      )}
      {dialog?.action === 'deny' && (
        <ReasonDialog
          title={t("Deny {username}'s request?", { username: dialog.request.username })}
          intro={t('The role stays the same. The user sees your reason, and gets it by email.')}
          confirmLabel={t('Deny')}
          onClose={() => setDialog(null)}
          onConfirm={async (reason) => {
            await denyRoleRequest(dialog.request.id, reason)
            await decided(t('The request has been denied.'))
          }}
        />
      )}
    </>
  )
}

/** The role is the one asked for; the administrator checks the district, or picks the farmer record. */
function ApproveDialog({ request, onClose, onApproved }) {
  const [failure, setFailure] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      role: request.requestedRole,
      districtId: request.districtId != null ? String(request.districtId) : '',
      farmer: null,
    },
  })
  const submit = handleSubmit(async ({ role, districtId, farmer }) => {
    setFailure(null)
    try {
      onApproved(await approveRoleRequest(request.id, scopeFields(role, districtId, farmer)))
    } catch (error) {
      const apiError = toApiError(error)
      if (conflictField(apiError) === 'farmer') setError('farmer', { message: apiError.message })
      else setFailure(apiError)
    }
  })

  return (
    <Dialog
      open
      title={t("Approve {username}'s request?", { username: request.username })}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {t('Cancel')}
          </Button>
          <Button onClick={submit} loading={isSubmitting}>
            {t('Approve')}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {failure && <Alert tone="error">{failure.message}</Alert>}
        <p className="text-sm">
          {t('The role changes from {from} to {to}.', {
            from: ROLE_LABELS[request.previousRole],
            to: ROLE_LABELS[request.requestedRole],
          })}
        </p>
        <p className="text-sm break-words text-muted">{t('Reason: {reason}', { reason: request.reason })}</p>
        <AccountRoleFields register={register} control={control} errors={errors} withRole={false} />
        <p className="text-sm text-muted">
          {t("The change applies from {username}'s next request.", { username: request.username })}
        </p>
      </form>
    </Dialog>
  )
}
