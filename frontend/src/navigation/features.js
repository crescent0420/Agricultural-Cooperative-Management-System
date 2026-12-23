import { REFERENCE_TABS } from '../features/reference/referenceTabs'
import { REPORT_TABS } from '../features/reports/reportTabs'
import { t } from '../i18n/i18n'
import { canAccess } from './access'
import { visibleMenu } from './visibleMenu'

/**
 * @typedef {object} Feature
 * @property {string} label
 * @property {string} to
 * @property {string} icon
 * @property {string | null} place  Where it belongs, shown beside the label.
 * @property {string} [words]  Other words people may search for.
 */

/** Other words for a menu page, by its address. */
const WORDS = {
  '/contributions': () => t('payments, money, fees'),
  '/my/contributions': () => t('payments, money, fees'),
  '/my/results': () => t('marks, scores, grades'),
  '/grading-scale': () => t('marks, scores, grades'),
  '/admin/users': () => t('accounts, people, roles'),
  '/admin/audit-log': () => t('history, events, logins'),
}

/** What the search finds besides the menu: pages behind a button or a tab, with the permissions of their routes. */
const moreFeatures = () => [
  {
    label: t('Register farmer'),
    to: '/farmers/new',
    icon: 'users',
    place: t('Farmers'),
    requires: { allOf: ['FARMER_MANAGE'] },
  },
  {
    label: t('New offering'),
    to: '/offerings/new',
    icon: 'wheat',
    place: t('Offerings'),
    requires: { allOf: ['OFFERING_MANAGE'] },
  },
  ...REPORT_TABS.map(({ path, label, permission }) => ({
    label,
    to: `/reports/${path}`,
    icon: 'chart-column',
    place: t('Reports'),
    requires: { allOf: [permission] },
  })),
  ...REFERENCE_TABS.map(({ to, label }) => ({
    label,
    to: `/reference/${to}`,
    icon: 'map',
    place: t('Reference data'),
    requires: { allOf: ['REFERENCE_READ'] },
  })),
  {
    label: t('Create account'),
    to: '/admin/users/new',
    icon: 'user-cog',
    place: t('Users'),
    requires: { allOf: ['USER_MANAGE'] },
  },
  {
    label: t('Profile settings'),
    to: '/account',
    icon: 'user-round',
    place: t('Your account'),
    words: t('name, picture, photo, language, dark mode, colours'),
    requires: {},
  },
  { label: t('Change password'), to: '/change-password', icon: 'key-round', place: t('Your account'), requires: {} },
]

/** Every page and action one user may open. @returns {Feature[]} */
export function visibleFeatures(permissions) {
  const has = (permission) => permissions.includes(permission)
  const menu = visibleMenu(permissions).flatMap((group) =>
    group.items.map(({ label, to, icon }) => ({ label, to, icon, place: group.label, words: WORDS[to]?.() })),
  )
  return [...menu, ...moreFeatures().filter((feature) => canAccess(feature.requires, has))]
}

/** Small letters without accents, so that "resultats" finds "Résultats". */
const plain = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()

/**
 * The features that hold every typed word (none while nothing is typed): anywhere in the name, or at the start of a word of the place and the
 * other words. Names that start with the text come first, then names that hold it.
 */
export function searchFeatures(features, query) {
  const text = plain(query.trim())
  if (!text) return []
  const typed = text.split(/\s+/)
  const rank = (feature) => {
    const label = plain(feature.label)
    if (label.startsWith(text)) return 0
    return label.includes(text) ? 1 : 2
  }
  return features
    .filter(({ label, place, words }) => {
      const name = plain(label)
      const others = plain(`${place ?? ''} ${words ?? ''}`).split(/[^\p{Letter}\p{Number}]+/u)
      return typed.every((word) => name.includes(word) || others.some((other) => other.startsWith(word)))
    })
    .sort((a, b) => rank(a) - rank(b))
}
