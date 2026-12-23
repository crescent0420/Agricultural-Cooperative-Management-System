import { Link } from 'react-router'
import { PlacesCell } from './OfferingsTable'
import { useOffering } from './useOffering'
import { t } from '../../i18n/i18n'
import { formatAmount } from '../../utils/format'

/** Offering page, Overview tab (URD FR-OFF-05). */
export function OfferingOverviewTab() {
  const o = useOffering()
  const rows = [
    { label: t('Crop programme'), value: o.programmeName },
    {
      label: t('Season'),
      value: (
        <Link to={`/seasons/${o.seasonId}`} className="font-medium text-link hover:underline">
          {o.seasonName}
        </Link>
      ),
    },
    { label: t('District'), value: o.districtName },
    { label: t('Field Officer'), value: o.fieldOfficerUsername },
    {
      label: t('Hectares per participant'),
      value: t('{hectaresPerParticipant} ha', { hectaresPerParticipant: formatAmount(o.hectaresPerParticipant) }),
    },
    { label: t('Enrolled / maximum'), value: <PlacesCell offering={o} /> },
    { label: t('Places left'), value: o.remainingPlaces },
  ]
  return (
    <section className="rounded-xl border border-line bg-card shadow-xs p-6">
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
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
