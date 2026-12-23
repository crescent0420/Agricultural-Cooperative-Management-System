import { describe, expect, it } from 'vitest'
import { ApiError } from '../../api/errors'
import { conflictField, humanize, roleScope, scopeFields } from './accountRules'

describe('account rules (UserService.resolveScope)', () => {
  it('attaches district staff to a district, farmers to a farmer record, others to nothing', () => {
    expect(roleScope('FIELD_OFFICER')).toBe('district')
    expect(roleScope('DISTRICT_AGRONOMIST')).toBe('district')
    expect(roleScope('FARMER')).toBe('farmer')
    expect(roleScope('FINANCE_OFFICER')).toBe('none')
    expect(scopeFields('FIELD_OFFICER', '15', { id: 7 })).toEqual({ districtId: 15, farmerId: null })
    expect(scopeFields('FARMER', '15', { id: 7 })).toEqual({ districtId: null, farmerId: 7 })
    expect(scopeFields('SYSTEM_ADMIN', '15', { id: 7 })).toEqual({ districtId: null, farmerId: null })
  })

  it('places a 409 under the field it is about, and makes event codes readable', () => {
    const conflict = (field) => new ApiError(409, 'Any language.', field ? [{ field, message: 'Any language.' }] : [])
    expect(conflictField(conflict('username'))).toBe('username')
    expect(conflictField(conflict('email'))).toBe('email')
    expect(conflictField(conflict('farmerId'))).toBe('farmer')
    expect(conflictField(conflict())).toBeNull()
    expect(conflictField(new ApiError(400, 'Not a conflict.', [{ field: 'username', message: '' }]))).toBeNull()
    expect(humanize('LOGIN_FAILURE')).toBe('Login failure')
    expect(humanize(null)).toBe('—')
  })
})
