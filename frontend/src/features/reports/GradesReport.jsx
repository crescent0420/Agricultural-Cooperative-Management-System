import { useQuery } from '@tanstack/react-query'
import { getGradeDistribution } from '../../api/reports'
import { formatAmount, formatCount, formatPercent } from '../../utils/format'
import { SERIES } from './chartColors'
import { GradeColumns } from './ReportCharts'
import { ReportTable, ReportView } from './ReportView'
import { t } from '../../i18n/i18n'

const gradeCell = (g) => (g ? `${formatCount(g.count)} (${formatPercent(g.percent)})` : '—')

/** FR-REP-04: grade distribution per programme offering. Only published results count. */
export function GradesReport({ filters, names }) {
  const query = useQuery({
    queryKey: ['reports', 'grade-distribution', filters.seasonId, filters.districtId],
    queryFn: () => getGradeDistribution(filters),
  })

  return (
    <ReportView
      query={query}
      names={{ ...names, withSeason: true }}
      emptyMessage={t('No programme offerings match these filters.')}
      tiles={(totals) => [
        { label: t('Offerings'), value: formatCount(totals.offerings) },
        { label: t('Published results'), value: formatCount(totals.published) },
        { label: t('Not yet published'), value: formatCount(totals.notYetPublished) },
        { label: t('Average final score'), value: formatAmount(totals.averageFinalScore) },
      ]}
      chart={({ totals }) =>
        totals.published > 0 ? (
          <GradeColumns
            label={t('Published results per grade')}
            grades={totals.grades}
            color={SERIES.blue}
            formatPercent={formatPercent}
          />
        ) : (
          <p className="rounded-xl border border-line bg-card shadow-xs px-4 py-6 text-center text-sm text-muted">
            {t('No results are published yet, so there is no grade distribution to show.')}
          </p>
        )
      }
      table={({ rows, totals }) => {
        // R-3: one column per grade of the totals (the current scale, best first, then any older grade).
        const grades = totals.grades.map((g) => g.grade)
        const find = (list, grade) => list.find((g) => g.grade === grade)
        return (
          <ReportTable
            caption={t('Grade distribution per offering')}
            rows={rows}
            rowKey={(r) => r.offeringId}
            totals={totals}
            columns={[
              { header: t('Offering'), cell: (r) => r.programmeName },
              {
                header: t('Season'),
                cell: (r) => r.seasonName,
                total: (totals) => t('{offerings} offerings', { offerings: formatCount(totals.offerings) }),
              },
              { header: t('District'), cell: (r) => r.districtName },
              { header: t('Field officer'), cell: (r) => r.fieldOfficerUsername ?? '—' },
              { header: t('Active enrolments'), numeric: true, cell: (r) => formatCount(r.activeEnrolments) },
              {
                header: t('Published'),
                numeric: true,
                cell: (r) => formatCount(r.published),
                total: (totals) => formatCount(totals.published),
              },
              {
                header: t('Not yet published'),
                numeric: true,
                cell: (r) => formatCount(r.notYetPublished),
                total: (totals) => formatCount(totals.notYetPublished),
              },
              {
                header: t('Average score'),
                numeric: true,
                cell: (r) => formatAmount(r.averageFinalScore),
                total: (totals) => formatAmount(totals.averageFinalScore),
              },
              ...grades.map((grade) => ({
                header: t('Grade {grade}', { grade }),
                numeric: true,
                cell: (r) => gradeCell(find(r.grades, grade)),
                total: (totals) => gradeCell(find(totals.grades, grade)),
              })),
            ]}
          />
        )
      }}
    />
  )
}
