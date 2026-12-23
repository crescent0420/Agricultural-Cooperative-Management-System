import { Link } from 'react-router'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EligibilityChecklist } from './EligibilityChecklist'
import { t } from '../../i18n/i18n'
import { formatAmount } from '../../utils/format'

/** One offering for the farmer: details, the eligibility checklist (items), and Enrol (or Enrolled). */
export function OfferingCard({ offering, items, met, enrolled, onEnrol }) {
  return (
    <article
      aria-label={`${offering.programmeName}, ${offering.seasonName}`}
      className="flex flex-col rounded-xl border border-line bg-card shadow-xs p-5"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{offering.programmeName}</h2>
          <p className="text-sm text-muted">
            {t('{seasonName} · {hectaresPerParticipant} ha · Field Officer {fieldOfficerUsername}', {
              seasonName: offering.seasonName,
              hectaresPerParticipant: formatAmount(offering.hectaresPerParticipant),
              fieldOfficerUsername: offering.fieldOfficerUsername,
            })}
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1.5">
          {!enrolled && (
            <Badge tone={met === items.length ? 'success' : 'neutral'}>
              {t('{met} of {total} met', { met, total: items.length })}
            </Badge>
          )}
          {offering.remainingPlaces === 0 && <Badge tone="danger">{t('Full')}</Badge>}
        </span>
      </div>
      <EligibilityChecklist items={items} />
      <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
        {enrolled ? (
          <>
            <Badge tone="success">{t('Enrolled')}</Badge>
            <Link to="/my/enrolments" className="text-sm font-semibold text-link hover:underline">
              {t('See my enrolments')}
            </Link>
          </>
        ) : (
          <>
            <Button onClick={() => onEnrol(offering)}>{t('Enrol')}</Button>
            <span className="text-xs text-muted">
              {t('The checklist is a guide; the system decides when you enrol.')}
            </span>
          </>
        )}
      </div>
    </article>
  )
}
