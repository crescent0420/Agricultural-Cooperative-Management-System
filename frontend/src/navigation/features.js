import { REFERENCE_TABS } from '../features/reference/referenceTabs'
import { REPORT_TABS } from '../features/reports/reportTabs'
import { inEveryList, t } from '../i18n/i18n'
import { canAccess } from './access'
import { visibleMenu } from './visibleMenu'

/**
 * @typedef {object} Feature
 * @property {string} label
 * @property {string} to
 * @property {string} icon
 * @property {string | null} place  Where it belongs, shown beside the label.
 * @property {string} [words]  Other words people may search for.
 * @property {{ label: string, place: string | null, words?: string }[]} [elsewhere]  The same in the other languages.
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
    words: t('name, username, email, role, picture, photo, language, dark mode, colours'),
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

/**
 * The same features, each with its names in the other languages, so that they are found in any language.
 * @param {string[]} permissions
 * @param {Awaited<ReturnType<typeof import('../i18n/i18n').everyList>>} lists
 */
export function featuresInEveryLanguage(permissions, lists) {
  const [features, ...others] = inEveryList(lists, () => visibleFeatures(permissions))
  return features.map((feature, i) => ({ ...feature, elsewhere: others.map((other) => other[i]) }))
}

/** Small letters without accents, so that "resultats" finds "Résultats". */
const plain = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()

/**
 * How well the names in one language fit: 0 the name starts with the text, 1 the name holds it, 2 every typed word
 * is somewhere in the name or starts a word of the place and the other words, Infinity it does not fit.
 */
function fit({ label, place, words }, text) {
  const name = plain(label)
  if (name.startsWith(text)) return 0
  if (name.includes(text)) return 1
  const others = plain(`${place ?? ''} ${words ?? ''}`).split(/[^\p{Letter}\p{Number}]+/u)
  const found = (word) => name.includes(word) || others.some((other) => other.startsWith(word))
  return text.split(/\s+/).every(found) ? 2 : Infinity
}

/** The features that fit what is typed (none while nothing is typed), the user's own language first. */
export function searchFeatures(features, query) {
  const text = plain(query.trim())
  if (!text) return []
  return features
    .map((feature) => ({
      feature,
      rank: Math.min(fit(feature, text), ...(feature.elsewhere ?? []).map((names) => 3 + fit(names, text))),
    }))
    .filter(({ rank }) => rank < Infinity)
    .sort((a, b) => a.rank - b.rank)
    .map(({ feature }) => feature)
}
