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
import { t } from '../../i18n/i18n'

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
    get title() {
      return t('Your farm, this season')
    },
    links: [
      {
        get label() {
          return t('Find an offering')
        },
        to: '/my/offerings',
      },
      {
        get label() {
          return t('My permits')
        },
        to: '/my/permits',
      },
    ],
  },
  FIELD_OFFICER: {
    get title() {
      return t('Your fields, from seed to score')
    },
    links: [
      {
        get label() {
          return t('My assigned offerings')
        },
        to: '/offerings/mine',
      },
      {
        get label() {
          return t('Verify a permit')
        },
        to: '/permits/verify',
      },
    ],
  },
  DISTRICT_AGRONOMIST: {
    get title() {
      return t('Good results start with a careful check')
    },
    links: [
      {
        get label() {
          return t('Review offerings')
        },
        to: '/offerings',
      },
      {
        get label() {
          return t('See the grades')
        },
        to: '/reports/grades',
      },
    ],
  },
  UNION_REGISTRAR: {
    get title() {
      return t('Every farmer, every season, in one place')
    },
    links: [
      {
        get label() {
          return t('Register a farmer')
        },
        to: '/farmers/new',
      },
      {
        get label() {
          return t('Plan the seasons')
        },
        to: '/seasons',
      },
    ],
  },
  FINANCE_OFFICER: {
    get title() {
      return t('Every contribution, accounted for')
    },
    links: [
      {
        get label() {
          return t('Open contributions')
        },
        to: '/contributions',
      },
      {
        get label() {
          return t('See what is owed')
        },
        to: '/reports/contributions',
      },
    ],
  },
  SYSTEM_ADMIN: {
    get title() {
      return t('The right access for the right people')
    },
    links: [
      {
        get label() {
          return t('Create an account')
        },
        to: '/admin/users/new',
      },
      {
        get label() {
          return t('Read the audit log')
        },
        to: '/admin/audit-log',
      },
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
  const hero = HEROES[user.role] ?? { title: t('Dashboard') }

  return (
    <>
      <Banner
        hero
        photo="terraces"
        title={hero.title}
        description={t('Welcome, {username} · {role}', {
          username: user.fullName ?? user.username,
          role: ROLE_LABELS[user.role] ?? user.role,
        })}
        links={hero.links}
      />
      <div className="mt-6 space-y-4">
        {notice && <Alert tone="success">{notice}</Alert>}
        {Dashboard ? <Dashboard /> : <p className="text-muted">{t('The menu shows what your role can open.')}</p>}
      </div>
    </>
  )
}
