import { ROLE_LABELS } from '../../types/auth'
import { t } from '../../i18n/i18n'

/** The roles in the order the forms list them. */
export const ROLES = Object.keys(ROLE_LABELS)

/**
 * What a role is attached to, as UserService.resolveScope requires: Field Officers and Agronomists to a
 * district, a farmer account to a farmer record, every other role to nothing.
 * @returns {'district' | 'farmer' | 'none'}
 */
export function roleScope(role) {
  if (role === 'FIELD_OFFICER' || role === 'DISTRICT_AGRONOMIST') return 'district'
  if (role === 'FARMER') return 'farmer'
  return 'none'
}

/** The body for POST /users and PATCH /users/{id}/role: only the attachment the role takes is sent. */
export function scopeFields(role, districtId, farmer) {
  const scope = roleScope(role)
  return {
    districtId: scope === 'district' ? Number(districtId) : null,
    farmerId: scope === 'farmer' ? (farmer?.id ?? null) : null,
  }
}

/** "Field Officer · Huye" for a role request, or only the role. */
export function roleWithDistrict({ requestedRole, districtName }) {
  return [ROLE_LABELS[requestedRole], districtName].filter(Boolean).join(' · ')
}

/** Same pattern as CreateUserRequest. */
export const USERNAME_RULES = {
  get required() {
    return t('Enter a username.')
  },
  pattern: {
    value: /^[a-z0-9._-]{3,50}$/,
    get message() {
      return t('3 to 50 characters: lowercase letters, digits, dot, underscore or hyphen.')
    },
  },
}

export const EMAIL_RULES = {
  get required() {
    return t('Enter an email address.')
  },
  maxLength: {
    value: 254,
    get message() {
      return t('The email address is too long.')
    },
  },
  pattern: {
    value: /^[^\s@]+@[^\s@]+$/,
    get message() {
      return t('Enter a valid email address.')
    },
  },
}

/**
 * Which form field a 409 belongs to (the username, the email or the farmer already has an account);
 * null = show it on top. The backend names the field, because its message can be in any of the three languages.
 */
export function conflictField(apiError) {
  if (apiError.status !== 409) return null
  const field = apiError.fieldErrors[0]?.field
  return field === 'farmerId' ? 'farmer' : (field ?? null)
}

/** Decision A1 (7 Nov 2026): the admin forms always link a farmer account to its farmer record. */
export const farmerRequired = () => t('Choose the farmer record this account belongs to.')

/** LOGIN_FAILURE → "Login failure". Works for event types added later too. */
export function humanize(code) {
  if (!code) return '—'
  const words = code.toLowerCase().replaceAll('_', ' ')
  return t(words.charAt(0).toUpperCase() + words.slice(1))
}
