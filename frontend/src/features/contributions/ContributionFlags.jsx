import { Badge } from '../../components/ui/Badge'
import { t } from '../../i18n/i18n'

/**
 * The backend's two payment rules, shown as they come (URD FR-FIN-01, FR-FIN-07):
 * enrolmentAllowed (at least 30% paid) and inputCollectionAllowed (100% paid).
 */
export function ContributionFlags({ contribution }) {
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {contribution.enrolmentAllowed ? (
        <Badge tone="success">{t('May enrol')}</Badge>
      ) : (
        <Badge>{t('Cannot enrol yet')}</Badge>
      )}
      {contribution.inputCollectionAllowed ? (
        <Badge tone="success">{t('May collect inputs')}</Badge>
      ) : (
        <Badge>{t('Cannot collect yet')}</Badge>
      )}
    </span>
  )
}
