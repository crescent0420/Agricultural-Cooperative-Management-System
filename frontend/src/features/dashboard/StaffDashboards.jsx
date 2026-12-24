import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { listAuditLogs } from '../../api/audit'
import { listContributions } from '../../api/contributions'
import { listMyOfferings, listOfferings } from '../../api/offerings'
import {
  getFarmersPerCooperative,
  getGradeDistribution,
  getOfferingCapacity,
  getOutstandingContributions,
} from '../../api/reports'
import { listUsers } from '../../api/users'
import { useAuth } from '../../auth/useAuth'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { useWaitingRoleRequests } from '../../hooks/useWaitingRoleRequests'
import { ROLE_LABELS } from '../../types/auth'
import { formatAmount, formatCount, formatDate, formatDateTime, formatPercent } from '../../utils/format'
import { FarmerLink } from '../admin/AccountBadges'
import { humanize } from '../admin/accountRules'
import { CardList, DashboardCard, Figure, Figures } from './DashboardCard'
import { OpenSeasonsCard } from './OpenSeasonsCard'
import { NEWEST_OFFERINGS, OFFERING_LIMIT, useResultCounts } from './dashboardQueries'
import { t, tn } from '../../i18n/i18n'

/** Offerings with results of one status waiting, and their total (decision D1). */
function WaitingResults({ title, offerings, status, linkLabel, empty, what }) {
  const counts = useResultCounts(offerings.data?.content, status)
  const query = offerings.error || offerings.isPending ? offerings : counts
  return (
    <DashboardCard title={title} query={query}>
      {(rows) => {
        const waiting = rows.filter((r) => r.count > 0)
        const total = waiting.reduce((sum, r) => sum + r.count, 0)
        const more = offerings.data.totalElements > OFFERING_LIMIT
        return (
          <div className="space-y-3">
            <Figure label={what} value={formatCount(total)} />
            <CardList
              empty={empty}
              rows={waiting.map(({ offering: o, count }) => ({
                key: o.id,
                main: `${o.programmeName} · ${o.seasonName}`,
                detail: o.districtName,
                to: `/offerings/${o.id}/results?status=${status}`,
                side: <span className="font-semibold text-ink">{count}</span>,
              }))}
            />
            {waiting.length > 0 && <p className="text-xs text-muted">{linkLabel}</p>}
            {more && (
              <p className="text-xs text-muted">
                {t('Only the {limit} newest of {total} offerings are checked.', {
                  limit: OFFERING_LIMIT,
                  total: offerings.data.totalElements,
                })}
              </p>
            )}
          </div>
        )
      }}
    </DashboardCard>
  )
}

/** Field Officer: own offerings with places, results still in draft, permit verification. */
export function FieldOfficerDashboard() {
  const offerings = useQuery({
    queryKey: ['offerings', 'mine', 'dashboard'],
    queryFn: () => listMyOfferings(NEWEST_OFFERINGS),
  })
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <DashboardCard
        title={t('My offerings')}
        query={offerings}
        to="/offerings/mine"
        linkLabel={t('Open my offerings')}
      >
        {(page) => (
          <CardList
            empty={t('No offering is assigned to you.')}
            rows={page.content.slice(0, 6).map((o) => ({
              key: o.id,
              main: `${o.programmeName} · ${o.seasonName}`,
              to: `/offerings/${o.id}`,
              side: (
                <span className="text-sm">
                  <span className="font-semibold text-ink">
                    {o.enrolledCount} / {o.maxParticipants}
                  </span>
                  <span className="block text-xs text-muted">{t('enrolled')}</span>
                </span>
              ),
            }))}
          />
        )}
      </DashboardCard>
      <WaitingResults
        title={t('Results still in draft')}
        offerings={offerings}
        status="DRAFT"
        what={t('draft results to finish and submit')}
        empty={t('No draft results: every result is submitted.')}
        linkLabel={t('Open an offering to enter scores and submit.')}
      />
      <DashboardCard title={t('Collection permits')} to="/permits/verify" linkLabel={t('Verify a permit')}>
        <p className="text-sm text-muted">
          {t('At input distribution, check a farmer’s permit number before handing over inputs.')}
        </p>
      </DashboardCard>
    </div>
  )
}

/** District Agronomist: results waiting for approval in the district, and the district's grades. */
export function AgronomistDashboard() {
  const { user } = useAuth()
  const offerings = useQuery({
    queryKey: ['offerings', 'district', user.districtId, 'dashboard'],
    queryFn: () => listOfferings(NEWEST_OFFERINGS, { districtId: user.districtId }),
  })
  const grades = useQuery({
    queryKey: ['reports', 'grade-distribution', undefined, user.districtId],
    queryFn: () => getGradeDistribution({ districtId: user.districtId }),
  })
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <WaitingResults
        title={t('Waiting for your approval')}
        offerings={offerings}
        status="SUBMITTED"
        what={t('submitted results to approve or return')}
        empty={t('Nothing is waiting for approval.')}
        linkLabel={t("Open an offering's results to approve or return them.")}
      />
      <DashboardCard
        title={t('Grades in your district')}
        query={grades}
        to="/reports/grades"
        linkLabel={t('Open the report')}
      >
        {({ totals }) => (
          <div className="space-y-3">
            <Figures>
              <Figure label={t('Published results')} value={formatCount(totals.published)} />
              <Figure label={t('Not yet published')} value={formatCount(totals.notYetPublished)} />
              <Figure label={t('Average final score')} value={formatAmount(totals.averageFinalScore)} />
            </Figures>
            {totals.published > 0 && (
              <p className="text-sm text-muted">
                {totals.grades.map((g) => `${g.grade} ${formatPercent(g.percent)}`).join(' · ')}
              </p>
            )}
          </div>
        )}
      </DashboardCard>
    </div>
  )
}

/** Union Registrar: open windows and the Union's headline figures from the reports. */
export function RegistrarDashboard() {
  const farmers = useQuery({
    queryKey: ['reports', 'farmers-per-cooperative', undefined],
    queryFn: () => getFarmersPerCooperative({}),
  })
  const capacity = useQuery({
    queryKey: ['reports', 'offering-capacity', undefined, undefined],
    queryFn: () => getOfferingCapacity({}),
  })
  const money = useQuery({
    queryKey: ['reports', 'outstanding-contributions', undefined, undefined],
    queryFn: () => getOutstandingContributions({}),
  })
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <OpenSeasonsCard />
      <DashboardCard title={t('Farmers')} query={farmers} to="/reports/farmers" linkLabel={t('Open the report')}>
        {({ totals }) => (
          <Figures>
            <Figure
              label={t('Farmers')}
              value={formatCount(totals.total)}
              sub={t('{cooperatives} cooperatives', { cooperatives: formatCount(totals.cooperatives) })}
            />
            <Figure label={t('Active')} value={formatCount(totals.active)} />
            <Figure label={t('Suspended')} value={formatCount(totals.suspended)} />
            <Figure label={t('Withdrawn')} value={formatCount(totals.withdrawn)} />
            <Figure label={t('Retired')} value={formatCount(totals.retired)} />
          </Figures>
        )}
      </DashboardCard>
      <DashboardCard
        title={t('Offering capacity')}
        query={capacity}
        to="/reports/capacity"
        linkLabel={t('Open the report')}
      >
        {({ totals }) => (
          <Figures>
            <Figure label={t('Capacity used')} value={formatPercent(totals.capacityUsedPercent)} />
            <Figure
              label={t('Enrolled')}
              value={formatCount(totals.enrolled)}
              sub={t('of {maxParticipants} places', { maxParticipants: formatCount(totals.maxParticipants) })}
            />
            <Figure
              label={t('Full offerings')}
              value={formatCount(totals.fullOfferings)}
              sub={t('of {offerings}', { offerings: formatCount(totals.offerings) })}
            />
          </Figures>
        )}
      </DashboardCard>
      <OutstandingCard query={money} />
    </div>
  )
}

function OutstandingCard({ query }) {
  return (
    <DashboardCard
      title={t('Contributions')}
      query={query}
      to="/reports/contributions"
      linkLabel={t('Open the report')}
    >
      {({ totals }) => (
        <Figures>
          <Figure label={t('Outstanding (RWF)')} value={formatAmount(totals.outstanding)} />
          <Figure label={t('Collected')} value={formatPercent(totals.collectedPercent)} />
          <Figure
            label={t('Pending payments (RWF)')}
            value={formatAmount(totals.pendingPayments)}
            sub={t('not counted as paid yet')}
          />
        </Figures>
      )}
    </DashboardCard>
  )
}

/** Finance Officer: what is still owed, per season and district, and the latest contributions. */
export function FinanceDashboard() {
  const money = useQuery({
    queryKey: ['reports', 'outstanding-contributions', undefined, undefined],
    queryFn: () => getOutstandingContributions({}),
  })
  const recent = useQuery({
    queryKey: ['contributions', 'dashboard'],
    queryFn: () => listContributions({ page: 0, size: 5, sortBy: 'createdAt', direction: 'desc' }),
  })
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <OutstandingCard query={money} />
      <DashboardCard
        title={t('Outstanding per season')}
        query={money}
        to="/reports/contributions"
        linkLabel={t('Open the report')}
      >
        {({ rows }) => (
          <CardList
            empty={t('No contribution has been set yet.')}
            rows={rows.map((r) => ({
              key: `${r.seasonId}-${r.districtId}`,
              main: `${r.seasonName} · ${r.districtName}`,
              detail: t('{collectedPercent} collected', { collectedPercent: formatPercent(r.collectedPercent) }),
              side: <span className="font-semibold text-ink">{`${formatAmount(r.outstanding)} RWF`}</span>,
            }))}
          />
        )}
      </DashboardCard>
      <DashboardCard
        title={t('Latest contributions')}
        query={recent}
        to="/contributions"
        linkLabel={t('Open contributions')}
        wide
      >
        {(page) => (
          <CardList
            empty={t('No contribution has been set yet.')}
            rows={page.content.map((c) => ({
              key: c.id,
              main: c.farmerName,
              detail: `${c.membershipNumber} · ${c.seasonName}`,
              to: `/contributions/${c.id}`,
              side: (
                <span className="text-sm">
                  <span className="font-semibold text-ink">{`${formatAmount(c.outstanding)} RWF`}</span>
                  <span className="block text-xs text-muted">
                    {t('outstanding · {paidPercent}% paid', { paidPercent: c.paidPercent })}
                  </span>
                </span>
              ),
            }))}
          />
        )}
      </DashboardCard>
    </div>
  )
}

/** System Administrator: number of accounts and the newest ones (decision D3), and the latest audit events. */
export function AdminDashboard() {
  const waiting = useWaitingRoleRequests()
  const users = useQuery({
    queryKey: ['users', 'dashboard'],
    queryFn: () => listUsers({ page: 0, size: 5, sortBy: 'createdAt', direction: 'desc' }),
  })
  const events = useQuery({
    queryKey: ['audit-logs', 'dashboard'],
    queryFn: () => listAuditLogs({ page: 0, size: 8, sortBy: 'occurredAt', direction: 'desc' }),
  })
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {waiting > 0 && (
        <div className="md:col-span-2">
          <Alert tone="warning">
            {tn(waiting, 'A role request waits for your decision.', '{count} role requests wait for your decision.')}{' '}
            <Link to="/admin/role-requests" className="font-semibold underline underline-offset-2">
              {t('Open role requests')}
            </Link>
          </Alert>
        </div>
      )}
      <DashboardCard title={t('Accounts')} query={users} to="/admin/users" linkLabel={t('Open users')}>
        {(page) => (
          <div className="space-y-3">
            <Figure label={t('accounts in total')} value={formatCount(page.totalElements)} />
            <CardList
              empty={t('There are no accounts.')}
              rows={page.content.map((u) => ({
                key: u.id,
                main: u.username,
                detail: t('{role} · created {date}', {
                  role: ROLE_LABELS[u.role] ?? u.role,
                  date: formatDate(u.createdAt),
                }),
                to: `/admin/users/${u.id}`,
                side:
                  u.role === 'FARMER' && u.farmerId == null ? (
                    <FarmerLink user={u} />
                  ) : (
                    !u.enabled && <Badge tone="danger">{t('Disabled')}</Badge>
                  ),
              }))}
            />
          </div>
        )}
      </DashboardCard>
      <DashboardCard
        title={t('Latest audit events')}
        query={events}
        to="/admin/audit-log"
        linkLabel={t('Open the audit log')}
      >
        {(page) => (
          <CardList
            empty={t('The audit log is empty.')}
            rows={page.content.map((e) => ({
              key: e.id,
              main: humanize(e.eventType),
              detail: `${formatDateTime(e.occurredAt)} · ${e.actorUsername ?? t('unknown')}`,
              side: e.success ? (
                <Badge tone="success">{t('Succeeded')}</Badge>
              ) : (
                <Badge tone="danger">{t('Failed')}</Badge>
              ),
            }))}
          />
        )}
      </DashboardCard>
    </div>
  )
}
