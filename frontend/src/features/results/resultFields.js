import { t } from '../../i18n/i18n'
import { formatAmount } from '../../utils/format'

/** The fields the result lists can sort by (ResultService.SORTABLE_FIELDS). */
export const RESULT_SORTABLE = ['id', 'createdAt', 'finalScore', 'status']

export const RESULT_STATUS_LABELS = {
  get DRAFT() {
    return t('Draft')
  },
  get SUBMITTED() {
    return t('Submitted')
  },
  get PUBLISHED() {
    return t('Published')
  },
}

/** A score as the API sends it, or a dash when there is none. */
export const scoreText = (value) => formatAmount(value)

/** ScoreEntry.score: @DecimalMin("0.00") @Digits(4, 2), and at most the inspection's maximum. */
export function scoreRules(maxScore, { required = false } = {}) {
  return {
    validate: (v) => {
      if (v === '' || v == null) return required ? t('Enter a score.') : true
      if (!/^\d{1,4}(\.\d{1,2})?$/.test(String(v))) return t('Use a number with at most 2 decimals.')
      return Number(v) <= Number(maxScore) || t('The score must be between 0 and {maxScore}.', { maxScore })
    },
  }
}
