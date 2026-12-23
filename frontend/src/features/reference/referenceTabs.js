import { t } from '../../i18n/i18n'

/** The four reference lists. Whoever may open the page (REFERENCE_READ) may open each of them. */
export const REFERENCE_TABS = [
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
