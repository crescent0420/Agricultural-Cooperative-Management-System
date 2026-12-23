import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { getOfferingCapacity } from '../../api/reports'
import { useAuth } from '../../auth/useAuth'
import { Badge } from '../../components/ui/Badge'
import { formatAmount, formatCount, formatPercent } from '../../utils/format'
import { CHART_LIMIT, limitNote, REMAINDER, SERIES } from './chartColors'
import { StackedBars } from './ReportCharts'
import { ReportTable, ReportView } from './ReportView'
import { t } from '../../i18n/i18n'

const SEATS = [
  {
    key: 'enrolled',
    get label() {
      return t('Enrolled')
    },
    color: SERIES.blue,
  },
  {
    key: 'placesLeft',
    get label() {
      return t('Places left')
    },
    color: REMAINDER,
  },
]

/** FR-REP-02: enrolments and capacity per programme offering. */
export function CapacityReport({ filters, names }) {
  const { hasPermission } = useAuth()
  // The same permissions as the /offerings/:id route.
  const canOpen = hasPermission('OFFERING_READ') && hasPermission('ENROLMENT_LIST_FOR_OFFERING')
  const query = useQuery({
    queryKey: ['reports', 'offering-capacity', filters.seasonId, filters.districtId],
    queryFn: () => getOfferingCapacity(filters),
  })
  const name = (r) => `${r.programmeName} · ${r.districtName} · ${r.seasonName}`

  return (
    <ReportView
      query={query}
      names={{ ...names, withSeason: true }}
      emptyMessage={t('No programme offerings match these filters.')}
      tiles={(totals) => [
        { label: t('Offerings'), value: formatCount(totals.offerings) },
        { label: t('Full offerings'), value: formatCount(totals.fullOfferings) },
        {
          label: t('Enrolled'),
          value: formatCount(totals.enrolled),
          sub: t('of {maxParticipants} places', { maxParticipants: formatCount(totals.maxParticipants) }),
        },
        { label: t('Capacity used'), value: formatPercent(totals.capacityUsedPercent) },
        {
          label: t('Places left'),
          value: formatCount(totals.placesLeft),
          sub: t('{cancelled} cancelled', { cancelled: formatCount(totals.cancelled) }),
        },
        { label: t('Hectares enrolled'), value: formatAmount(totals.hectaresEnrolled) },
      ]}
      chart={({ rows }) => (
        <StackedBars
          label={t('Enrolled and places left per offering')}
          data={rows.slice(0, CHART_LIMIT).map((r) => ({
            ...r,
            label: name(r),
            fullLabel: name(r),
            detail: t('{fieldOfficerUsername} · {capacityUsedPercent} used', {
              fieldOfficerUsername: r.fieldOfficerUsername ?? t('No field officer'),
              capacityUsedPercent: formatPercent(r.capacityUsedPercent),
            }),
          }))}
          series={SEATS}
          format={formatCount}
          total={{ label: t('Places'), value: (r) => r.maxParticipants }}
          note={limitNote(rows.length, t('offerings (newest season first)'))}
        />
      )}
      table={({ rows, totals }) => (
        <ReportTable
          caption={t('Enrolments and capacity per offering')}
          rows={rows}
          rowKey={(r) => r.offeringId}
          totals={totals}
          columns={[
            {
              header: t('Offering'),
              cell: (r) =>
                canOpen ? (
                  <Link to={`/offerings/${r.offeringId}`} className="font-medium text-link hover:underline">
                    {r.programmeName}
                  </Link>
                ) : (
                  r.programmeName
                ),
            },
            {
              header: t('Season'),
              cell: (r) => r.seasonName,
              total: (totals) => t('{offerings} offerings', { offerings: formatCount(totals.offerings) }),
            },
            { header: t('District'), cell: (r) => r.districtName },
            { header: t('Field officer'), cell: (r) => r.fieldOfficerUsername ?? '—' },
            {
              header: t('Places'),
              numeric: true,
              cell: (r) => formatCount(r.maxParticipants),
              total: (totals) => formatCount(totals.maxParticipants),
            },
            {
              header: t('Enrolled'),
              numeric: true,
              cell: (r) => formatCount(r.enrolled),
              total: (totals) => formatCount(totals.enrolled),
            },
            {
              header: t('Cancelled'),
              numeric: true,
              cell: (r) => formatCount(r.cancelled),
              total: (totals) => formatCount(totals.cancelled),
            },
            {
              header: t('Places left'),
              numeric: true,
              cell: (r) => formatCount(r.placesLeft),
              total: (totals) => formatCount(totals.placesLeft),
            },
            {
              header: t('Used'),
              numeric: true,
              cell: (r) => (
                <span className="inline-flex items-center gap-2">
                  {r.full && <Badge>{t('Full')}</Badge>}
                  {formatPercent(r.capacityUsedPercent)}
                </span>
              ),
              total: (totals) => formatPercent(totals.capacityUsedPercent),
            },
            {
              header: t('Hectares'),
              numeric: true,
              cell: (r) => formatAmount(r.hectaresEnrolled),
              total: (totals) => formatAmount(totals.hectaresEnrolled),
            },
          ]}
        />
      )}
    />
  )
}
