import { Badge } from '../../components/ui/Badge'
import { t } from '../../i18n/i18n'

export function EnrolmentStatusBadge({ status }) {
  return status === 'ENROLLED' ? <Badge tone="success">{t('Enrolled')}</Badge> : <Badge>{t('Cancelled')}</Badge>
}
