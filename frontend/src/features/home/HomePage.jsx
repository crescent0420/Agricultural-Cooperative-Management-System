import { useLocation } from 'react-router'
import { useAuth } from '../../auth/useAuth'
import { Banner } from '../../components/layout/Banner'
import { Alert } from '../../components/ui/Alert'
import { ROLE_LABELS } from '../../types/auth'
import { FarmerDashboard } from '../dashboard/FarmerDashboard'
import {
  AdminDashboard,
  AgronomistDashboard,
  FieldOfficerDashboard,
  FinanceDashboard,
  RegistrarDashboard,
} from '../dashboard/StaffDashboards'

const DASHBOARDS = {
  FARMER: FarmerDashboard,
  FIELD_OFFICER: FieldOfficerDashboard,
  DISTRICT_AGRONOMIST: AgronomistDashboard,
  UNION_REGISTRAR: RegistrarDashboard,
  FINANCE_OFFICER: FinanceDashboard,
  SYSTEM_ADMIN: AdminDashboard,
}

/** The words and buttons on the start page's photo, per role. Each button leads to a page the role may open. */
const HEROES = {
  FARMER: {
    title: 'Your farm, this season',
    links: [
      { label: 'Find an offering', to: '/my/offerings' },
      { label: 'My permits', to: '/my/permits' },
    ],
  },
  FIELD_OFFICER: {
    title: 'Your fields, from seed to score',
    links: [
      { label: 'My assigned offerings', to: '/offerings/mine' },
      { label: 'Verify a permit', to: '/permits/verify' },
    ],
  },
  DISTRICT_AGRONOMIST: {
    title: 'Good results start with a careful check',
    links: [
      { label: 'Review offerings', to: '/offerings' },
      { label: 'See the grades', to: '/reports/grades' },
    ],
  },
  UNION_REGISTRAR: {
    title: 'Every farmer, every season, in one place',
    links: [
      { label: 'Register a farmer', to: '/farmers/new' },
      { label: 'Plan the seasons', to: '/seasons' },
    ],
  },
  FINANCE_OFFICER: {
    title: 'Every contribution, accounted for',
    links: [
      { label: 'Open contributions', to: '/contributions' },
      { label: 'See what is owed', to: '/reports/contributions' },
    ],
  },
  SYSTEM_ADMIN: {
    title: 'The right access for the right people',
    links: [
      { label: 'Create an account', to: '/admin/users/new' },
      { label: 'Read the audit log', to: '/admin/audit-log' },
    ],
  },
}

/**
 * The start page: the dashboard of the logged-in role (URD §17). There is no dashboard endpoint (G5), so
 * each card is built from requests the role may already make, and loads and fails on its own.
 */
export function HomePage() {
  const { user } = useAuth()
  const location = useLocation()
  const notice = location.state?.notice
  if (!user) return null
  const Dashboard = DASHBOARDS[user.role]
  const hero = HEROES[user.role] ?? { title: 'Dashboard' }

  return (
    <>
      <Banner
        hero
        photo="terraces"
        title={hero.title}
        description={`Welcome, ${user.username} · ${ROLE_LABELS[user.role] ?? user.role}`}
        links={hero.links}
      />
      <div className="mt-6 space-y-4">
        {notice && <Alert tone="success">{notice}</Alert>}
        {Dashboard ? <Dashboard /> : <p className="text-muted">The menu shows what your role can open.</p>}
      </div>
    </>
  )
}
