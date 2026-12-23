import { Link } from 'react-router'
import { DataTable } from '../../components/ui/DataTable'
import { formatAmount } from '../../utils/format'
import { ContributionFlags } from './ContributionFlags'
import { t } from '../../i18n/i18n'

/** Contributions with every figure exactly as the backend sends it (FR-FIN-01: nothing calculated here). */
export function ContributionsTable({ query, sort, onSort, emptyMessage, showFarmer = true }) {
  const columns = [
    showFarmer && {
      header: t('Farmer'),
      cell: (c) => (
        <Link to={`/contributions/${c.id}`} className="font-medium text-link hover:underline">
          {c.farmerName}
          <span className="block font-mono text-xs font-normal text-muted">{c.membershipNumber}</span>
        </Link>
      ),
    },
    {
      header: t('Season'),
      cell: (c) =>
        showFarmer ? (
          c.seasonName
        ) : (
          <Link to={`/contributions/${c.id}`} className="font-medium text-link hover:underline">
            {c.seasonName}
          </Link>
        ),
    },
    { header: t('Due'), sortField: 'amountDue', className: 'text-right', cell: (c) => formatAmount(c.amountDue) },
    { header: t('Paid (confirmed)'), className: 'text-right', cell: (c) => formatAmount(c.confirmedPaid) },
    { header: t('Pending'), className: 'text-right', cell: (c) => formatAmount(c.pendingAmount) },
    {
      header: t('Outstanding'),
      className: 'text-right',
      cell: (c) => <span className="font-semibold">{formatAmount(c.outstanding)}</span>,
    },
    { header: t('Paid'), className: 'text-right', cell: (c) => `${c.paidPercent}%` },
    { header: t('Allows'), cell: (c) => <ContributionFlags contribution={c} /> },
  ].filter(Boolean)
  return (
    <DataTable
      caption={t('Contributions')}
      columns={columns}
      rows={query.data?.content}
      rowKey={(c) => c.id}
      loading={query.isPending}
      error={query.error}
      emptyMessage={emptyMessage}
      sort={sort}
      onSort={onSort}
    />
  )
}
