import { Link } from 'react-router'
import { Badge } from '../../components/ui/Badge'
import { DataTable } from '../../components/ui/DataTable'
import { t } from '../../i18n/i18n'
import { formatAmount } from '../../utils/format'

/** "12 / 40" with a Full badge when no place is left (URD FR-OFF-01). The numbers come from the backend. */
export function PlacesCell({ offering }) {
  return (
    <span className="inline-flex items-center gap-2">
      {offering.enrolledCount} / {offering.maxParticipants}
      {offering.remainingPlaces === 0 && <Badge tone="danger">{t('Full')}</Badge>}
    </span>
  )
}

/** The offerings table shared by "Offerings" and "My assigned offerings". */
export function OfferingsTable({ query, sort, onSort, emptyMessage }) {
  return (
    <DataTable
      caption={t('Programme offerings')}
      columns={[
        {
          header: t('Programme'),
          cell: (o) => (
            <Link to={`/offerings/${o.id}`} className="font-medium text-link hover:underline">
              {o.programmeName}
            </Link>
          ),
        },
        { header: t('Season'), cell: (o) => o.seasonName },
        { header: t('District'), cell: (o) => o.districtName },
        { header: t('Field Officer'), cell: (o) => o.fieldOfficerUsername },
        {
          header: t('Ha per farmer'),
          sortField: 'hectaresPerParticipant',
          className: 'text-right',
          cell: (o) => formatAmount(o.hectaresPerParticipant),
        },
        { header: t('Enrolled / max'), sortField: 'enrolledCount', cell: (o) => <PlacesCell offering={o} /> },
        { header: t('Places left'), className: 'text-right', cell: (o) => o.remainingPlaces },
      ]}
      rows={query.data?.content}
      rowKey={(o) => o.id}
      loading={query.isPending}
      error={query.error}
      emptyMessage={emptyMessage}
      sort={sort}
      onSort={onSort}
    />
  )
}
