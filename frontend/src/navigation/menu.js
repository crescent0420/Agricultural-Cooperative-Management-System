/**
 * @typedef {object} MenuItem
 * @property {string} label
 * @property {string} to
 * @property {string} icon  A name from components/ui/icons.jsx.
 * @property {import('./access').Requirement} requires
 * @property {string} arrivesIn  The feature branch that replaces this page's placeholder.
 */

/**
 * @typedef {object} MenuGroup
 * @property {string | null} label  null = no heading (the first group)
 * @property {MenuItem[]} items
 */

/** @type {MenuGroup[]} The sidebar, as in URD section 13. Each item opens only for users holding its permissions. */
export const MENU = [
  {
    label: null,
    items: [{ label: 'Dashboard', to: '/', icon: 'layout-dashboard', requires: {}, arrivesIn: 'dashboards' }],
  },
  {
    label: 'My area',
    items: [
      {
        label: 'My profile',
        to: '/my/profile',
        icon: 'user-round',
        requires: { allOf: ['PROFILE_READ_OWN'] },
        arrivesIn: 'farmers',
      },
      {
        label: 'Offerings for me',
        to: '/my/offerings',
        icon: 'sprout',
        requires: { allOf: ['ENROLMENT_CREATE'] },
        arrivesIn: 'enrolment',
      },
      {
        label: 'My enrolments',
        to: '/my/enrolments',
        icon: 'clipboard-list',
        requires: { allOf: ['ENROLMENT_READ_OWN'] },
        arrivesIn: 'enrolment',
      },
      {
        label: 'My contributions',
        to: '/my/contributions',
        icon: 'wallet',
        requires: { allOf: ['CONTRIBUTION_READ_OWN'] },
        arrivesIn: 'payments',
      },
      {
        label: 'My results',
        to: '/my/results',
        icon: 'award',
        requires: { allOf: ['RESULT_READ_OWN'] },
        arrivesIn: 'inspections and results',
      },
      {
        label: 'My permits',
        to: '/my/permits',
        icon: 'ticket',
        requires: { allOf: ['PERMIT_READ_OWN'] },
        arrivesIn: 'permits',
      },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Farmers', to: '/farmers', icon: 'users', requires: { allOf: ['FARMER_LIST'] }, arrivesIn: 'farmers' },
      {
        label: 'Offerings',
        to: '/offerings',
        icon: 'wheat',
        // Farmers also hold OFFERING_READ but use "Offerings for me"; only staff can list an offering's farmers.
        requires: { allOf: ['OFFERING_READ', 'ENROLMENT_LIST_FOR_OFFERING'] },
        arrivesIn: 'seasons and offerings',
      },
      {
        label: 'My assigned offerings',
        to: '/offerings/mine',
        icon: 'list-checks',
        requires: { allOf: ['OFFERING_READ_ASSIGNED'] },
        arrivesIn: 'seasons and offerings',
      },
      {
        label: 'Seasons',
        to: '/seasons',
        icon: 'calendar-days',
        requires: { allOf: ['SEASON_READ'] },
        arrivesIn: 'seasons and offerings',
      },
    ],
  },
  {
    label: 'Finance',
    items: [
      {
        label: 'Contributions',
        to: '/contributions',
        icon: 'banknote',
        requires: { allOf: ['CONTRIBUTION_LIST'] },
        arrivesIn: 'payments',
      },
    ],
  },
  {
    label: 'Permits',
    items: [
      {
        label: 'Verify a permit',
        to: '/permits/verify',
        icon: 'badge-check',
        requires: { allOf: ['PERMIT_VERIFY'] },
        arrivesIn: 'permits',
      },
      {
        label: 'Permit attempts',
        to: '/permits/attempts',
        icon: 'shield-alert',
        requires: { allOf: ['PERMIT_ATTEMPT_READ'] },
        arrivesIn: 'permits',
      },
    ],
  },
  {
    label: 'Insight',
    items: [
      {
        label: 'Reports',
        to: '/reports',
        icon: 'chart-column',
        requires: {
          anyOf: [
            'REPORT_FARMERS_PER_COOPERATIVE',
            'REPORT_OFFERING_CAPACITY',
            'REPORT_OUTSTANDING_CONTRIBUTIONS',
            'REPORT_GRADE_DISTRIBUTION',
          ],
        },
        arrivesIn: 'reports',
      },
    ],
  },
  {
    label: 'Setup',
    items: [
      {
        label: 'Reference data',
        to: '/reference',
        icon: 'map',
        requires: { allOf: ['REFERENCE_READ'] },
        arrivesIn: 'reference data',
      },
      {
        label: 'Grading scale',
        to: '/grading-scale',
        icon: 'scale',
        requires: { allOf: ['GRADING_SCALE_READ'] },
        arrivesIn: 'reference data',
      },
    ],
  },
  {
    label: 'Administration',
    items: [
      {
        label: 'Users',
        to: '/admin/users',
        icon: 'user-cog',
        requires: { allOf: ['USER_MANAGE'] },
        arrivesIn: 'administration',
      },
      {
        label: 'Audit log',
        to: '/admin/audit-log',
        icon: 'scroll-text',
        requires: { allOf: ['AUDIT_LOG_READ'] },
        arrivesIn: 'administration',
      },
    ],
  },
  {
    label: 'Account',
    items: [
      {
        label: 'Permission matrix',
        to: '/permissions',
        icon: 'lock-keyhole',
        requires: { allOf: ['PERMISSION_MATRIX_READ'] },
        arrivesIn: 'administration',
      },
    ],
  },
]
