import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { toApiError } from '../../api/errors'
import { listOfferingResults } from '../../api/results'
import { DataTable } from '../../components/ui/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { Select } from '../../components/ui/Select'
import { usePagedList } from '../../hooks/usePagedList'
import { formatDateTime } from '../../utils/format'
import { ForbiddenPage } from '../errors/ForbiddenPage'
import { useOffering } from '../offerings/useOffering'
import { RESULT_SORTABLE, RESULT_STATUS_LABELS, scoreText } from './resultFields'
import { ResultStatusBadge } from './ResultStatusBadge'
import { t } from '../../i18n/i18n'

/**
 * Offering page, Results tab (URD FR-RES-03). An Agronomist finds the results waiting for approval with the
 * Submitted filter (decision R3). The backend allows Registrar, Admin, the district's Agronomist and the
 * offering's Field Officer.
 */
export function OfferingResultsTab() {
  const offering = useOffering()
  const list = usePagedList({ sortBy: 'id', direction: 'asc' }, RESULT_SORTABLE)
  const status = list.filter('status')
  const results = useQuery({
    queryKey: ['results', 'offering', offering.id, list.params, status],
    queryFn: () => listOfferingResults(offering.id, list.params, status),
    placeholderData: keepPreviousData,
  })
  if (results.error && toApiError(results.error).status === 403) return <ForbiddenPage />

  return (
    <section className="space-y-3">
      <div className="max-w-xs">
        <Select label={t('Status')} value={status} onChange={(e) => list.setFilter('status', e.target.value)}>
          <option value="">{t('All')}</option>
          {Object.entries(RESULT_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <DataTable
        caption={t('Results')}
        columns={[
          {
            header: t('Farmer'),
            cell: (r) => (
              <Link to={`/results/${r.id}`} className="font-medium text-link hover:underline">
                {r.farmerName}
              </Link>
            ),
          },
          { header: t('Membership no.'), cell: (r) => <span className="font-mono text-xs">{r.membershipNumber}</span> },
          { header: t('Status'), sortField: 'status', cell: (r) => <ResultStatusBadge status={r.status} /> },
          {
            header: t('Final score'),
            sortField: 'finalScore',
            className: 'text-right',
            cell: (r) => scoreText(r.finalScore),
          },
          { header: t('Grade'), cell: (r) => r.grade ?? '—' },
          { header: t('Published'), cell: (r) => formatDateTime(r.publishedAt) },
        ]}
        rows={results.data?.content}
        rowKey={(r) => r.id}
        loading={results.isPending}
        error={results.error}
        emptyMessage={status ? t('No results with this status.') : t('No scores have been entered yet.')}
        sort={list.params}
        onSort={list.toggleSort}
      />
      <Pagination page={results.data} onPage={list.setPage} onSize={list.setSize} />
    </section>
  )
}
