import { t } from '../../i18n/i18n'

// Farmer statuses as the screens show them.

/** @type {import('../../types/farmer').FarmerStatus[]} */
export const FARMER_STATUSES = ['ACTIVE', 'SUSPENDED', 'WITHDRAWN', 'RETIRED']

export const STATUS_LABELS = {
  get ACTIVE() {
    return t('Active')
  },
  get SUSPENDED() {
    return t('Suspended')
  },
  get WITHDRAWN() {
    return t('Withdrawn')
  },
  get RETIRED() {
    return t('Retired')
  },
}

/** What each status means for the farmer, taken from the course brief's rules (enrolment and permits need Active). */
export const STATUS_MEANINGS = {
  get ACTIVE() {
    return t('May enrol in programmes and receive collection permits when the other conditions are met.')
  },
  get SUSPENDED() {
    return t('May not enrol or receive a collection permit while suspended.')
  },
  get WITHDRAWN() {
    return t('Has left the Union; may not enrol or receive a collection permit. Can be reactivated.')
  },
  get RETIRED() {
    return t('Final: the status can no longer be changed.')
  },
}

/**
 * The changes the backend accepts, copied from com.acms.enums.FarmerStatus.canChangeTo.
 * URD FR-FAR-05 asks the dropdown to offer only these; the backend still checks every change (422 otherwise).
 * farmerStatus.test.js fails if this table and the backend's rule ever disagree.
 */
export const NEXT_STATUSES = {
  ACTIVE: ['SUSPENDED', 'WITHDRAWN', 'RETIRED'],
  SUSPENDED: ['ACTIVE', 'WITHDRAWN', 'RETIRED'],
  WITHDRAWN: ['ACTIVE'],
  RETIRED: [],
}
