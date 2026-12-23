import { NavLink } from 'react-router'
import { LazyOutlet } from '../../components/layout/LazyOutlet'
import { PageHeader } from '../../components/layout/PageHeader'
import { t } from '../../i18n/i18n'

const TABS = [
  {
    to: 'districts',
    get label() {
      return t('Districts')
    },
  },
  {
    to: 'cooperatives',
    get label() {
      return t('Cooperatives')
    },
  },
  {
    to: 'programmes',
    get label() {
      return t('Crop programmes')
    },
  },
  {
    to: 'trainings',
    get label() {
      return t('Trainings')
    },
  },
]

/** /reference: the four reference lists as tabs (URD FR-REF-01..06). */
export function ReferencePage() {
  return (
    <>
      <PageHeader
        photo="terraces"
        title={t('Reference data')}
        description={t('Districts, cooperatives, crop programmes and trainings used across ACMS.')}
      />
      <nav aria-label={t('Reference data')} className="mb-5 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `-mb-px border-b-2 px-4 py-2 text-sm font-semibold whitespace-nowrap ${
                isActive ? 'border-link text-link' : 'border-transparent text-muted hover:text-ink'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <LazyOutlet />
    </>
  )
}
