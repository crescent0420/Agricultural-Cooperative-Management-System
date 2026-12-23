import { t } from '../../i18n/i18n'

/** The four management reports, each shown only to holders of its permission (URD FR-REP-01..04). */
export const REPORT_TABS = [
  {
    path: 'farmers',
    get label() {
      return t('Farmers per cooperative')
    },
    permission: 'REPORT_FARMERS_PER_COOPERATIVE',
    bySeason: false,
  },
  {
    path: 'capacity',
    get label() {
      return t('Offering capacity')
    },
    permission: 'REPORT_OFFERING_CAPACITY',
    bySeason: true,
  },
  {
    path: 'contributions',
    get label() {
      return t('Outstanding contributions')
    },
    permission: 'REPORT_OUTSTANDING_CONTRIBUTIONS',
    bySeason: true,
  },
  {
    path: 'grades',
    get label() {
      return t('Grade distribution')
    },
    permission: 'REPORT_GRADE_DISTRIBUTION',
    bySeason: true,
  },
]

export const REPORT_PERMISSIONS = REPORT_TABS.map((tab) => tab.permission)
