import { useQuery } from '@tanstack/react-query'
import { getFarmersPerCooperative } from '../../api/reports'
import { formatCount } from '../../utils/format'
import { CHART_LIMIT, limitNote, SERIES } from './chartColors'
import { StackedBars } from './ReportCharts'
import { ReportTable, ReportView } from './ReportView'
import { t } from '../../i18n/i18n'

const STATUSES = [
  {
    key: 'active',
    get label() {
      return t('Active')
    },
    color: SERIES.blue,
  },
  {
    key: 'suspended',
    get label() {
      return t('Suspended')
    },
    color: SERIES.orange,
  },
  {
    key: 'withdrawn',
    get label() {
      return t('Withdrawn')
    },
    color: SERIES.aqua,
  },
  {
    key: 'retired',
    get label() {
      return t('Retired')
    },
    color: SERIES.yellow,
  },
]

/** FR-REP-01: farmers per cooperative and status. No season filter (farmers are counted by current status). */
export function FarmersReport({ filters, names }) {
  const query = useQuery({
    queryKey: ['reports', 'farmers-per-cooperative', filters.districtId],
    queryFn: () => getFarmersPerCooperative({ districtId: filters.districtId }),
  })

  return (
    <ReportView
      query={query}
      names={{ ...names, withSeason: false }}
      emptyMessage={t('There are no cooperatives in this district.')}
      tiles={(totals) => [
        { label: t('Cooperatives'), value: formatCount(totals.cooperatives) },
        { label: t('Farmers'), value: formatCount(totals.total) },
        ...STATUSES.map((s) => ({ label: s.label, value: formatCount(totals[s.key]) })),
      ]}
      chart={({ rows }) => {
        // The cooperatives with the most farmers; cooperatives without farmers stay in the table only.
        const top = rows
          .filter((r) => r.total > 0)
          .toSorted((a, b) => b.total - a.total || a.cooperativeName.localeCompare(b.cooperativeName))
          .slice(0, CHART_LIMIT)
          .map((r) => ({ ...r, label: r.cooperativeName, fullLabel: r.cooperativeName, detail: r.districtName }))
        if (top.length === 0) return null
        return (
          <StackedBars
            label={t('Farmers per cooperative, by status')}
            data={top}
            series={STATUSES}
            format={formatCount}
            total={{ label: t('Total'), value: (r) => r.total }}
            note={limitNote(rows.filter((r) => r.total > 0).length, t('cooperatives with farmers'))}
          />
        )
      }}
      table={({ rows, totals }) => (
        <ReportTable
          caption={t('Farmers per cooperative')}
          rows={rows}
          rowKey={(r) => r.cooperativeId}
          totals={totals}
          columns={[
            { header: t('Cooperative'), cell: (r) => r.cooperativeName },
            {
              header: t('District'),
              cell: (r) => r.districtName,
              total: (totals) => t('{cooperatives} cooperatives', { cooperatives: formatCount(totals.cooperatives) }),
            },
            ...STATUSES.map((s) => ({
              header: s.label,
              numeric: true,
              cell: (r) => formatCount(r[s.key]),
              total: (totals) => formatCount(totals[s.key]),
            })),
            {
              header: t('Total'),
              numeric: true,
              cell: (r) => formatCount(r.total),
              total: (totals) => formatCount(totals.total),
            },
          ]}
        />
      )}
    />
  )
}
