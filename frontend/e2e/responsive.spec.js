import { expect, test } from '@playwright/test'
import { ACCOUNTS } from './support/accounts'
import { logIn } from './support/ui'

// T4 (Phase 6): phone, tablet and desktop. No page may need sideways scrolling (wide tables scroll inside their
// own box, which is allowed), and the menu must be reachable at every width. Screenshots go to
// e2e-results/screens/ for a look by eye.

const SIZES = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 800 },
]

const PAGES = {
  [ACCOUNTS.registrar]: [
    '/',
    '/farmers',
    '/farmers/new',
    '/seasons',
    '/offerings',
    '/contributions',
    '/reports/farmers',
  ],
  [ACCOUNTS.farmer]: ['/', '/my/offerings', '/my/enrolments', '/my/contributions', '/my/permits'],
  [ACCOUNTS.admin]: [
    '/account',
    '/admin/users',
    '/admin/role-requests?status=ALL',
    '/admin/demo-links',
    '/admin/audit-log',
    '/permissions',
  ],
}

for (const size of SIZES) {
  for (const [username, paths] of Object.entries(PAGES)) {
    test(`${size.name} (${size.width} px): ${username}'s pages fit the screen`, async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: size.height })
      await logIn(page, username)
      for (const path of paths) {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
        await page.waitForLoadState('networkidle')
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        expect(overflow, `${path} is ${overflow} px wider than the screen`).toBeLessThanOrEqual(0)
        const file = `${size.name}-${username}${path.replaceAll('/', '_') || '_home'}.png`
        await page.screenshot({ path: `e2e-results/screens/${file}`, fullPage: true })
      }

      // The menu: always shown on desktop, behind the menu button on phone and tablet.
      if (size.width < 1024) {
        await page.getByRole('button', { name: 'Open menu' }).click()
        await expect(page.locator('#mobile-menu').getByRole('link', { name: 'Dashboard' })).toBeVisible()
        await page.keyboard.press('Escape')
      } else {
        await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
      }
    })
  }
}

test.describe('on a touch screen', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true })

  test('every box to fill in has letters of 16 px or more, so an iPhone does not zoom in on it', async ({ page }) => {
    const check = async (path) => {
      const sizes = await page
        .locator('input:not([type=file]), select, textarea')
        .evaluateAll((boxes) => boxes.map((box) => parseFloat(getComputedStyle(box).fontSize)))
      expect(sizes.length, path).toBeGreaterThan(0)
      expect(Math.min(...sizes), path).toBeGreaterThanOrEqual(16)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.body.clientWidth)
      expect(overflow, path).toBeLessThanOrEqual(0)
    }
    for (const path of ['/login', '/register', '/forgot-password']) {
      await page.goto(path)
      await expect(page.getByRole('textbox').first()).toBeVisible()
      await check(path)
    }
    await logIn(page, ACCOUNTS.registrar)
    for (const path of ['/farmers', '/farmers/new', '/account']) {
      await page.goto(path)
      await expect(page.getByRole('main').locator('input:not([type=file])').first()).toBeVisible()
      await check(path)
    }
  })
})

test('the Kinyarwanda hints inside the boxes are never cut off, on a phone or a small laptop', async ({ page }) => {
  await logIn(page, ACCOUNTS.registrar)
  await page.evaluate(() => localStorage.setItem('acms.language', 'rw'))
  for (const width of [360, 1024]) {
    await page.setViewportSize({ width, height: 700 })
    for (const path of ['/contributions', '/permits/attempts']) {
      await page.goto(path)
      const box = page.getByPlaceholder("Izina cyangwa nimero y'umunyamuryango")
      await expect(box).toBeVisible()
      const { words, room } = await box.evaluate((input) => {
        const style = getComputedStyle(input)
        const hint = getComputedStyle(input, '::placeholder')
        const pen = document.createElement('canvas').getContext('2d')
        pen.font = `${hint.fontWeight} ${hint.fontSize} ${hint.fontFamily}`
        const edges = ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth']
        const taken = edges.reduce((sum, edge) => sum + parseFloat(style[edge]), 0)
        return {
          words: pen.measureText(input.placeholder).width,
          room: input.getBoundingClientRect().width - taken,
        }
      })
      expect(words, `${path} at ${width} px`).toBeLessThanOrEqual(room)
    }
  }
})
