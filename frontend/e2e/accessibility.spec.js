import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { ACCOUNTS } from './support/accounts'
import { logIn } from './support/ui'

// axe checks every page against WCAG 2.2 level A and AA: names for buttons and boxes, contrast, headings in tables,
// the size of touch targets... In light and in dark, because each has its own colours. It finds about half of what
// can go wrong; using the pages with only the keyboard, or with a screen reader, still needs a person.

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const PUBLIC = ['/login', '/register', '/forgot-password', '/demo']

const PAGES = {
  [ACCOUNTS.registrar]: [
    '/',
    '/farmers',
    '/farmers/new',
    '/farmers/1',
    '/farmers/1/trainings',
    '/farmers/1/results',
    '/seasons',
    '/seasons/1',
    '/offerings',
    '/offerings/new',
    '/offerings/1',
    '/offerings/1/results',
    '/contributions',
    '/contributions/1',
    '/permits/verify',
    '/permits/attempts',
    '/reports/farmers',
    '/reports/capacity',
    '/reports/contributions',
    '/reports/grades',
    '/reference/districts',
    '/reference/cooperatives',
    '/reference/programmes',
    '/reference/programmes/1',
    '/reference/trainings',
    '/grading-scale',
  ],
  [ACCOUNTS.farmer]: [
    '/',
    '/my/profile',
    '/my/offerings',
    '/my/enrolments',
    '/my/results',
    '/my/contributions',
    '/my/permits',
  ],
  [ACCOUNTS.officer]: ['/', '/offerings/mine', '/offerings/1/inspections', '/enrolments/1', '/enrolments/4/scores'],
  [ACCOUNTS.agronomist]: ['/', '/offerings/1/results', '/results/1'],
  [ACCOUNTS.finance]: ['/', '/contributions/6'],
  [ACCOUNTS.admin]: [
    '/',
    '/account',
    '/permissions',
    '/admin/users',
    '/admin/users/1',
    '/admin/users/new',
    '/admin/role-requests?status=ALL',
    '/admin/demo-links',
    '/admin/audit-log',
  ],
}

/** Opens one page and checks it. The other pages are still checked when this one has a problem. */
async function check(page, path) {
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  await expect(page.getByRole('heading', { name: /Page not found|Not available to you/ })).toHaveCount(0)
  await page.waitForLoadState('networkidle')
  await checkNow(page, path)
}

async function checkNow(page, where) {
  const { violations } = await new AxeBuilder({ page }).withTags(RULES).analyze()
  const problems = violations.flatMap(({ id, nodes }) =>
    nodes.map((node) => `${id}: ${node.target.join(' ')} (${node.any[0]?.message ?? node.failureSummary})`),
  )
  expect.soft(problems, where).toEqual([])
}

for (const colorScheme of ['light', 'dark']) {
  test.describe(`${colorScheme} colours`, () => {
    test.use({ colorScheme })
    test.setTimeout(120_000)

    test('the pages before logging in', async ({ page }) => {
      for (const path of PUBLIC) await check(page, path)
    })

    for (const [username, paths] of Object.entries(PAGES)) {
      test(`${username}'s pages`, async ({ page }) => {
        await logIn(page, username)
        for (const path of paths) await check(page, path)
      })
    }

    test('the phone menu and a dialog', async ({ page }) => {
      await logIn(page, ACCOUNTS.registrar)
      await page.goto('/reference/trainings')
      await page.getByRole('button', { name: 'New training' }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await checkNow(page, 'the dialog "New training"')

      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto('/')
      await page.getByRole('button', { name: 'Open menu' }).click()
      await expect(page.locator('#mobile-menu')).toBeVisible()
      await checkNow(page, 'the menu on a phone')
    })
  })
}
