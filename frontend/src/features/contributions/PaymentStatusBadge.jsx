import { Badge } from '../../components/ui/Badge'
import { t } from '../../i18n/i18n'

const LOOK = {
  PENDING: {
    tone: 'warning',
    get label() {
      return t('Pending')
    },
  },
  CONFIRMED: {
    tone: 'success',
    get label() {
      return t('Confirmed')
    },
  },
  FAILED: {
    tone: 'danger',
    get label() {
      return t('Failed')
    },
  },
}

export function PaymentStatusBadge({ status }) {
  const look = LOOK[status] ?? { tone: 'neutral', label: status }
  return <Badge tone={look.tone}>{look.label}</Badge>
}
