import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { listMyEnrolments } from '../../api/enrolments'
import { useAuth } from '../../auth/useAuth'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/ui/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { Select } from '../../components/ui/Select'
import { usePagedList } from '../../hooks/usePagedList'
import { formatDateTime, formatAmount } from '../../utils/format'
import { SeasonFilter } from '../offerings/SeasonFilter'
import { GetPermitDialog } from '../permits/GetPermitDialog'
import { CancelEnrolmentDialog } from './CancelEnrolmentDialog'
import { EnrolmentStatusBadge } from './EnrolmentStatusBadge'
import { ENROLMENT_SORTABLE } from './enrolmentFields'
import { useCancelEnrolment } from './useCancelEnrolment'
import { t } from '../../i18n/i18n'

/** /my/enrolments: the farmer's own enrolments, by season and status; cancel (URD FR-ENR-03, FR-ENR-04). */
export function MyEnrolmentsPage() {
  const { hasPermission } = useAuth()
  const list = usePagedList({ sortBy: 'enrolledAt', direction: 'desc' }, ENROLMENT_SORTABLE)
  const seasonId = list.filter('seasonId')
  const status = list.filter('status')
  const { cancel, reasonRequired } = useCancelEnrolment()
  const [cancelling, setCancelling] = useState(null)
  const [permitFor, setPermitFor] = useState(null)

  const enrolments = useQuery({
    queryKey: ['enrolments', 'mine', list.params, seasonId, status],
    queryFn: () => listMyEnrolments(list.params, { seasonId: seasonId ? Number(seasonId) : undefined, status }),
    placeholderData: keepPreviousData,
  })

  const columns = [
    {
      header: t('Programme'),
      cell: (e) => (
        <Link to={`/enrolments/${e.id}`} className="font-medium text-link hover:underline">
          {e.programmeName}
        </Link>
      ),
    },
    { header: t('Season'), cell: (e) => e.seasonName },
    { header: t('Hectares'), className: 'text-right', cell: (e) => formatAmount(e.hectares) },
    { header: t('Status'), sortField: 'status', cell: (e) => <EnrolmentStatusBadge status={e.status} /> },
    { header: t('Enrolled'), sortField: 'enrolledAt', cell: (e) => formatDateTime(e.enrolledAt) },
    {
      header: t('Cancelled'),
      cell: (e) =>
        e.status === 'CANCELLED' ? (
          <span>
            {formatDateTime(e.cancelledAt)}
            {e.cancellationReason && (
              <span className="block text-xs text-muted">
                {t('Reason: {cancellationReason}', { cancellationReason: e.cancellationReason })}
              </span>
            )}
          </span>
        ) : (
          '—'
        ),
    },
  ]
  if (hasPermission('ENROLMENT_CANCEL') || hasPermission('PERMIT_GENERATE')) {
    columns.push({
      header: t('Actions'),
      className: 'text-right',
      cell: (e) =>
        e.status === 'ENROLLED' && (
          <span className="inline-flex gap-3">
            {hasPermission('PERMIT_GENERATE') && (
              <Button
                variant="link"
                onClick={() => setPermitFor(e)}
                aria-label={t('Get the permit for {programmeName}', { programmeName: e.programmeName })}
              >
                {t('Get permit')}
              </Button>
            )}
            {hasPermission('ENROLMENT_CANCEL') && (
              <Button
                variant="link"
                onClick={() => setCancelling(e)}
                aria-label={t('Cancel {programmeName}', { programmeName: e.programmeName })}
              >
                {t('Cancel')}
              </Button>
            )}
          </span>
        ),
    })
  }

  return (
    <>
      <PageHeader
        photo="maize"
        title={t('My enrolments')}
        description={t('The crop programmes you are enrolled in, season by season.')}
      />
      <div className="mb-4 grid max-w-xl gap-3 sm:grid-cols-2">
        <SeasonFilter value={seasonId} onChange={(v) => list.setFilter('seasonId', v)} />
        <Select label={t('Status')} value={status} onChange={(e) => list.setFilter('status', e.target.value)}>
          <option value="">{t('All')}</option>
          <option value="ENROLLED">{t('Enrolled')}</option>
          <option value="CANCELLED">{t('Cancelled')}</option>
        </Select>
      </div>
      <DataTable
        caption={t('My enrolments')}
        columns={columns}
        rows={enrolments.data?.content}
        rowKey={(e) => e.id}
        loading={enrolments.isPending}
        error={enrolments.error}
        emptyMessage={
          seasonId || status
            ? t('No enrolments match these filters.')
            : t('You have not enrolled in any programme yet.')
        }
        sort={list.params}
        onSort={list.toggleSort}
      />
      <Pagination page={enrolments.data} onPage={list.setPage} onSize={list.setSize} />
      {permitFor && <GetPermitDialog enrolment={permitFor} onClose={() => setPermitFor(null)} />}
      {cancelling && (
        <CancelEnrolmentDialog
          enrolment={cancelling}
          reasonRequired={reasonRequired}
          onCancel={(reason) => cancel({ id: cancelling.id, reason })}
          onClose={() => setCancelling(null)}
        />
      )}
    </>
  )
}
