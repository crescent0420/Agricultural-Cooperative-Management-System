import { StatusBadge } from './StatusBadge'
import { t } from '../../i18n/i18n'

/** A farmer's record as a list of labelled values; used on the farmer page and on "My profile". */
export function FarmerDetailsCard({ farmer, actions }) {
  const rows = [
    { label: t('Membership number'), value: <span className="font-mono">{farmer.membershipNumber}</span> },
    { label: t('Full name'), value: farmer.fullName },
    { label: t('National ID'), value: <span className="font-mono">{farmer.nationalId}</span> },
    { label: t('Phone number'), value: farmer.phoneNumber || '—' },
    { label: t('Cooperative'), value: farmer.cooperativeName },
    { label: t('District'), value: farmer.districtName },
    { label: t('Status'), value: <StatusBadge status={farmer.status} /> },
  ]
  return (
    <section className="rounded-xl border border-line bg-card shadow-xs p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t('Farmer details')}</h2>
        {actions}
      </div>
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {rows.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-xs font-semibold text-muted">{label}</dt>
            <dd className="mt-1 text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
