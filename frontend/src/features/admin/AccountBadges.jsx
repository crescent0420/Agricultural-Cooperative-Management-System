import { Badge } from '../../components/ui/Badge'
import { t } from '../../i18n/i18n'

/** Enabled or disabled, and whether the email address is verified. */
export function AccountBadges({ user }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {user.enabled ? <Badge tone="success">{t('Enabled')}</Badge> : <Badge tone="danger">{t('Disabled')}</Badge>}
      {user.emailVerified ? (
        <Badge>{t('Email verified')}</Badge>
      ) : (
        <Badge tone="warning">{t('Email not verified')}</Badge>
      )}
    </span>
  )
}

/**
 * The farmer record of a farmer account. The administrator cannot open farmer records (G6, decision A2),
 * so only its number is shown. A farmer account without one cannot use the system until it is linked.
 */
export function FarmerLink({ user }) {
  if (user.role !== 'FARMER') return '—'
  return user.farmerId != null ? (
    t('Farmer #{farmerId}', { farmerId: user.farmerId })
  ) : (
    <Badge tone="warning">{t('Not linked')}</Badge>
  )
}
