import { Badge } from '../../components/ui/Badge'
import { t } from '../../i18n/i18n'

/** Whether farmers may enrol in the season right now (SeasonResponse.enrolmentOpen). */
export function WindowBadge({ open }) {
  return open ? <Badge tone="success">{t('Enrolment open')}</Badge> : <Badge>{t('Enrolment closed')}</Badge>
}
