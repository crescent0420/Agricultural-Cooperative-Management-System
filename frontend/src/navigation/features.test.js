import { matchRoutes } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { chooseLanguage, everyList, t } from '../i18n/i18n'
import { routes } from '../routes/routes'
import { ROLE_PERMISSIONS } from '../test/rolePermissions'
import { canAccess } from './access'
import { featuresInEveryLanguage, searchFeatures, visibleFeatures } from './features'

const find = (role, query) => searchFeatures(visibleFeatures(ROLE_PERMISSIONS[role]), query).map((f) => f.label)

describe('the feature search', () => {
  afterEach(() => chooseLanguage('en'))

  it.each(Object.keys(ROLE_PERMISSIONS))('offers %s only pages that exist and that they may open', (role) => {
    const permissions = ROLE_PERMISSIONS[role]
    const features = visibleFeatures(permissions)
    expect(new Set(features.map((f) => f.to)).size).toBe(features.length)
    for (const { to } of features) {
      const found = matchRoutes(routes, to)
      expect(found.at(-1).route.path, to).not.toBe('*')
      const guards = found.map(({ route }) => route.element?.props.requires).filter(Boolean)
      expect(
        guards.every((guard) => canAccess(guard, (p) => permissions.includes(p))),
        to,
      ).toBe(true)
    }
  })

  it('finds actions behind a button, only for the roles that have them', () => {
    expect(find('UNION_REGISTRAR', 'register')).toContain('Register farmer')
    expect(find('FIELD_OFFICER', 'register')).not.toContain('Register farmer')
    expect(find('SYSTEM_ADMIN', 'create account')).toEqual(['Create account'])
  })

  it('puts a page whose name starts with the text first, and knows other words for a page', () => {
    expect(find('FINANCE_OFFICER', 'contr')[0]).toBe('Contributions')
    expect(find('FINANCE_OFFICER', 'money')).toEqual(['Contributions'])
    expect(find('FINANCE_OFFICER', 'zzz')).toEqual([])
  })

  it('searches in the chosen language, with or without accents', async () => {
    await chooseLanguage('fr')
    expect(find('FARMER', 'resultats')).toContain('Mes résultats')
  })

  it('finds a page by its name in any language, shown in the chosen one, whose own words come first', async () => {
    await chooseLanguage('rw')
    const features = featuresInEveryLanguage(ROLE_PERMISSIONS.UNION_REGISTRAR, await everyList())
    const first = (query) => searchFeatures(features, query)[0]
    expect(first('farmers').to).toBe('/farmers')
    expect(first('agriculteurs').to).toBe('/farmers')
    expect(first('abahinzi').to).toBe('/farmers')
    expect(first('farmers').label).toBe(t('Farmers'))
    expect(t('Farmers')).toBe('Abahinzi')

    await chooseLanguage('en')
    const english = featuresInEveryLanguage(ROLE_PERMISSIONS.UNION_REGISTRAR, await everyList())
    expect(searchFeatures(english, 'saisons')[0].label).toBe('Seasons')
    expect(searchFeatures(english, 're')[0].label).toMatch(/^Re/)
  })
})
