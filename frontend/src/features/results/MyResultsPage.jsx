import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { listMyResults } from '../../api/results'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/ui/DataTable'
import { Pagination } from '../../components/ui/Pagination'
import { usePagedList } from '../../hooks/usePagedList'
import { formatDateTime } from '../../utils/format'
import { RESULT_SORTABLE, scoreText } from './resultFields'
import { t } from '../../i18n/i18n'

/** /my/results: the farmer's own published results (URD FR-RES-07). The backend never returns the others. */
export function MyResultsPage() {
  const list = usePagedList({ sortBy: 'id', direction: 'desc' }, RESULT_SORTABLE)
  const results = useQuery({
    queryKey: ['results', 'mine', list.params],
    queryFn: () => listMyResults(list.params),
    placeholderData: keepPreviousData,
  })
  return (
    <>
      <PageHeader
        photo="tea"
        title={t('My results')}
        description={t('Your published season results, with their quality grade.')}
      />
      <DataTable
        caption={t('My results')}
        columns={[
          {
            header: t('Programme'),
            cell: (r) => (
              <Link to={`/results/${r.id}`} className="font-medium text-link hover:underline">
                {r.programmeName}
              </Link>
            ),
          },
          { header: t('Season'), cell: (r) => r.seasonName },
          {
            header: t('Final score'),
            sortField: 'finalScore',
            className: 'text-right',
            cell: (r) => scoreText(r.finalScore),
          },
          { header: t('Grade'), cell: (r) => <span className="font-semibold">{r.grade ?? '—'}</span> },
          { header: t('Published'), cell: (r) => formatDateTime(r.publishedAt) },
        ]}
        rows={results.data?.content}
        rowKey={(r) => r.id}
        loading={results.isPending}
        error={results.error}
        emptyMessage={t('No published results yet. They appear here once the District Agronomist approves them.')}
        sort={list.params}
        onSort={list.toggleSort}
      />
      <Pagination page={results.data} onPage={list.setPage} onSize={list.setSize} />
    </>
  )
}
