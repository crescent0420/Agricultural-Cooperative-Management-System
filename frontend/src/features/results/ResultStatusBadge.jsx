import { Badge } from '../../components/ui/Badge'
import { t } from '../../i18n/i18n'

const LABELS = {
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

/** Draft (grey), Submitted: waiting for the Agronomist (amber), Published (green). */
export function ResultStatusBadge({ status }) {
  const tone = status === 'PUBLISHED' ? 'success' : status === 'SUBMITTED' ? 'warning' : 'neutral'
  return <Badge tone={tone}>{LABELS[status] ?? status}</Badge>
}
