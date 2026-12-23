import { t } from '../../i18n/i18n'
import { STATUS_LABELS } from '../farmers/farmerStatus'

/**
 * The eligibility checklist of URD FR-ENR-01: one line per condition, each with a tick or a cross and a reason.
 * Every answer is read from the backend's data (enrolmentOpen, the farmer's status, the contribution's own
 * enrolmentAllowed flag, the missing-prerequisites list, remainingPlaces); nothing is worked out here.
 * Advice only: the backend makes the decision when the farmer clicks Enrol.
 *
 * @param {object} data
 * @param {import('../../types/season').Offering} data.offering
 * @param {import('../../types/season').Season | undefined} data.season
 * @param {import('../../types/farmer').Farmer | undefined} data.profile
 * @param {import('../../types/enrolment').Contribution | null | undefined} data.contribution  null = none recorded
 * @param {import('../../types/reference').Training[] | undefined} data.missing  undefined = still loading
 * @returns {{ label: string, ok: boolean | null, reason: string }[]}  ok null = not known yet
 */
export function eligibilityChecklist({ offering, season, profile, contribution, missing }) {
  const unknown = (label) => ({ label, ok: null, reason: t('Checking…') })
  return [
    season
      ? {
          label: t('Enrolment window open'),
          ok: season.enrolmentOpen,
          reason: season.enrolmentOpen
            ? t('Enrolment for {name} is open.', { name: season.name })
            : t('Enrolment for {name} is closed.', { name: season.name }),
        }
      : unknown(t('Enrolment window open')),
    profile
      ? {
          label: t('Your status is Active'),
          ok: profile.status === 'ACTIVE',
          reason:
            profile.status === 'ACTIVE'
              ? t('You are Active.')
              : t('Your status is {status}.', { status: STATUS_LABELS[profile.status].toLowerCase() }),
        }
      : unknown(t('Your status is Active')),
    contribution === undefined
      ? unknown(t('At least 30% of the contribution paid'))
      : contribution === null
        ? {
            label: t('At least 30% of the contribution paid'),
            ok: false,
            reason: t('No input contribution is recorded for you in {seasonName}.', {
              seasonName: offering.seasonName,
            }),
          }
        : {
            label: t('At least 30% of the contribution paid'),
            ok: contribution.enrolmentAllowed,
            reason: t('You have paid {paidPercent}% of the {seasonName} contribution.', {
              paidPercent: contribution.paidPercent,
              seasonName: offering.seasonName,
            }),
          },
    missing === undefined
      ? unknown(t('Prerequisite trainings completed'))
      : {
          label: t('Prerequisite trainings completed'),
          ok: missing.length === 0,
          reason:
            missing.length === 0
              ? t('All prerequisite trainings completed.')
              : t('Still needed: {trainings}.', { trainings: missing.map((training) => training.name).join(', ') }),
        },
    {
      label: t('Places left'),
      ok: offering.remainingPlaces > 0,
      reason:
        offering.remainingPlaces > 0
          ? t('{remainingPlaces} of {maxParticipants} places left.', {
              remainingPlaces: offering.remainingPlaces,
              maxParticipants: offering.maxParticipants,
            })
          : t('This offering is full.'),
    },
  ]
}

/**
 * Orders the farmer's offerings for "Offerings for me" (requested 7 Nov 2026): first those meeting every
 * requirement, then by how many are met, most first; offerings the farmer is already enrolled in come last,
 * as there is nothing left to do there. Ties keep the backend's order (newest first). Ordering only:
 * the backend still decides every enrolment.
 *
 * @param {{ offering: object, items: { ok: boolean | null }[], enrolled: boolean }[]} rows
 */
export function rankOfferings(rows) {
  const met = (row) => row.items.filter((item) => item.ok === true).length
  return rows
    .map((row, index) => ({ ...row, met: met(row), index }))
    .sort((a, b) => Number(a.enrolled) - Number(b.enrolled) || b.met - a.met || a.index - b.index)
}
