import { useQuery } from '@tanstack/react-query'
import { getOutstandingContributions } from '../../api/reports'
import { formatAmount, formatCount, formatPercent } from '../../utils/format'
import { CHART_LIMIT, limitNote, SERIES } from './chartColors'
import { StackedBars } from './ReportCharts'
import { ReportTable, ReportView } from './ReportView'
import { t } from '../../i18n/i18n'

// Paid + outstanding = amount due. Pending payments are part of "outstanding" until the Finance Officer confirms them.
const MONEY = [
  {
    key: 'confirmedPaid',
    get label() {
      return t('Confirmed paid')
    },
    color: SERIES.blue,
  },
  {
    key: 'outstanding',
    get label() {
      return t('Outstanding')
    },
    color: SERIES.orange,
  },
]
const rwf = (v) => t('{v} RWF', { v: formatAmount(v) })

/** FR-REP-03: outstanding contributions per season and district. */
export function ContributionsReport({ filters, names }) {
  const query = useQuery({
    queryKey: ['reports', 'outstanding-contributions', filters.seasonId, filters.districtId],
    queryFn: () => getOutstandingContributions(filters),
  })
  const name = (r) => `${r.seasonName} · ${r.districtName}`

  return (
    <ReportView
      query={query}
      names={{ ...names, withSeason: true }}
      emptyMessage={t('No contributions match these filters.')}
      tiles={(totals) => [
        {
          label: t('Amount due (RWF)'),
          value: formatAmount(totals.amountDue),
          sub: t('{contributions} contributions', { contributions: formatCount(totals.contributions) }),
        },
        { label: t('Confirmed paid (RWF)'), value: formatAmount(totals.confirmedPaid) },
        { label: t('Outstanding (RWF)'), value: formatAmount(totals.outstanding) },
        { label: t('Collected'), value: formatPercent(totals.collectedPercent) },
        {
          label: t('Pending payments (RWF)'),
          value: formatAmount(totals.pendingPayments),
          sub: t('not counted as paid yet'),
        },
        {
          label: t('Fully paid'),
          value: formatCount(totals.fullyPaid),
          sub: t('{partlyPaid} partly · {unpaid} unpaid', {
            partlyPaid: formatCount(totals.partlyPaid),
            unpaid: formatCount(totals.unpaid),
          }),
        },
      ]}
      chart={({ rows }) => (
        <StackedBars
          label={t('Confirmed paid and outstanding (RWF) per season and district')}
          data={rows.slice(0, CHART_LIMIT).map((r) => ({
            ...r,
            confirmedPaid: Number(r.confirmedPaid),
            outstanding: Number(r.outstanding),
            label: name(r),
            fullLabel: name(r),
            detail: t('{collectedPercent} collected · {pendingPayments} pending', {
              collectedPercent: formatPercent(r.collectedPercent),
              pendingPayments: rwf(r.pendingPayments),
            }),
          }))}
          series={MONEY}
          format={formatAmount}
          total={{ label: t('Amount due'), value: (r) => r.amountDue }}
          note={limitNote(rows.length, t('season and district rows'))}
        />
      )}
      table={({ rows, totals }) => (
        <ReportTable
          caption={t('Outstanding contributions per season and district')}
          rows={rows}
          rowKey={(r) => `${r.seasonId}-${r.districtId}`}
          totals={totals}
          columns={[
            { header: t('Season'), cell: (r) => r.seasonName },
            { header: t('District'), cell: (r) => r.districtName },
            {
              header: t('Contributions'),
              numeric: true,
              cell: (r) => formatCount(r.contributions),
              total: (totals) => formatCount(totals.contributions),
            },
            {
              header: t('Due (RWF)'),
              numeric: true,
              cell: (r) => formatAmount(r.amountDue),
              total: (totals) => formatAmount(totals.amountDue),
            },
            {
              header: t('Confirmed paid'),
              numeric: true,
              cell: (r) => formatAmount(r.confirmedPaid),
              total: (totals) => formatAmount(totals.confirmedPaid),
            },
            {
              header: t('Pending'),
              numeric: true,
              cell: (r) => formatAmount(r.pendingPayments),
              total: (totals) => formatAmount(totals.pendingPayments),
            },
            {
              header: t('Outstanding'),
              numeric: true,
              cell: (r) => formatAmount(r.outstanding),
              total: (totals) => formatAmount(totals.outstanding),
            },
            {
              header: t('Collected'),
              numeric: true,
              cell: (r) => formatPercent(r.collectedPercent),
              total: (totals) => formatPercent(totals.collectedPercent),
            },
            {
              header: t('Fully paid'),
              numeric: true,
              cell: (r) => formatCount(r.fullyPaid),
              total: (totals) => formatCount(totals.fullyPaid),
            },
            {
              header: t('Partly paid'),
              numeric: true,
              cell: (r) => formatCount(r.partlyPaid),
              total: (totals) => formatCount(totals.partlyPaid),
            },
            {
              header: t('Unpaid'),
              numeric: true,
              cell: (r) => formatCount(r.unpaid),
              total: (totals) => formatCount(totals.unpaid),
            },
          ]}
        />
      )}
    />
  )
}
