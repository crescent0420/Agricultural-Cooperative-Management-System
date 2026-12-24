import { t } from '../i18n/i18n'

// The backend's authentication DTOs and enums, written as JSDoc so editors can show them.

/**
 * com.acms.enums.Role
 * @typedef {'FARMER' | 'FIELD_OFFICER' | 'DISTRICT_AGRONOMIST' | 'UNION_REGISTRAR' | 'FINANCE_OFFICER' | 'SYSTEM_ADMIN'} Role
 */

/** How each role is named on screen. */
export const ROLE_LABELS = {
  get FARMER() {
    return t('Farmer')
  },
  get FIELD_OFFICER() {
    return t('Field Officer')
  },
  get DISTRICT_AGRONOMIST() {
    return t('District Agronomist')
  },
  get UNION_REGISTRAR() {
    return t('Union Registrar')
  },
  get FINANCE_OFFICER() {
    return t('Finance Officer')
  },
  get SYSTEM_ADMIN() {
    return t('System Administrator')
  },
}

/**
 * One of the 44 permissions of com.acms.security.Permission, e.g. 'FARMER_LIST' or 'REFERENCE_MANAGE'.
 * The full list, and which role holds which, is docs/permission-matrix.md (also GET /api/permissions).
 * @typedef {string} Permission
 */

/**
 * POST /api/auth/login -> data (com.acms.dto.LoginResponse)
 * @typedef {object} LoginResponse
 * @property {string} accessToken
 * @property {string} tokenType
 * @property {number} expiresIn  Seconds until the token expires (30 minutes by default).
 * @property {boolean} mustChangePassword
 */

/**
 * GET /api/auth/me -> data (com.acms.dto.CurrentUserResponse)
 * @typedef {object} CurrentUser
 * @property {number} id
 * @property {string} username
 * @property {string | null} fullName  A farmer's comes from their farmer record.
 * @property {string | null} email
 * @property {Role} role
 * @property {boolean} emailVerified
 * @property {boolean} mustChangePassword
 * @property {number | null} districtId
 * @property {number | null} farmerId
 * @property {boolean} demo  A visitor of the demo, who can look but not change anything.
 * @property {Permission[]} permissions  Empty while the one-time password must still be changed.
 */
