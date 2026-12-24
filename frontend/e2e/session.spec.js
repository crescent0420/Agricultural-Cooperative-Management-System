import { expect, test } from '@playwright/test'
import { ACCOUNTS, unique } from './support/accounts'
import { Api } from './support/api'
import { tamper } from './support/tokens'
import { logIn, logOut, mainMenu, openUserMenu } from './support/ui'

// T3 (Phase 6): logging in and out, an expired or tampered token, refused and unknown pages.

test('a visitor without a session is sent to the login page', async ({ page }) => {
  await page.goto('/farmers')
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible()
})

test('a wrong password is refused in red and nobody is logged in', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Username').fill(ACCOUNTS.registrar)
  await page.getByLabel('Password', { exact: true }).fill('not-the-password-123')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
})

test('a tampered token ends the session: back to the login page with "session expired"', async ({ page }) => {
  await logIn(page, ACCOUNTS.registrar)
  // Change one character of the stored token's signature, as if it had been edited or forged.
  const session = JSON.parse(await page.evaluate(() => sessionStorage.getItem('acms.session')))
  session.token = tamper(session.token)
  await page.evaluate((value) => sessionStorage.setItem('acms.session', value), JSON.stringify(session))
  await mainMenu(page).getByRole('link', { name: 'Farmers', exact: true }).click()
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByText('Your session has expired. Please log in again.')).toBeVisible()
})

test('logging out ends the session; pages need a new login', async ({ page }) => {
  await logIn(page, ACCOUNTS.finance)
  await logOut(page)
  await expect(page).toHaveURL(/\/login$/)
  await page.goto('/contributions')
  await expect(page).toHaveURL(/\/login$/)
})

test('an administrator makes a demo link; the visitor looks around, changes nothing, and is out when it is turned off', async ({
  page,
  browser,
}) => {
  const label = unique('Interview')
  await logIn(page, ACCOUNTS.admin)
  await page.goto('/admin/demo-links')
  await page.getByRole('button', { name: 'Make a demo link' }).click()
  const maker = page.getByRole('dialog')
  await maker.getByLabel('Who is it for?').fill(label)
  await maker.getByRole('button', { name: 'Make the link' }).click()
  const { pathname, search } = new URL(await maker.getByLabel(`Link for ${label}`).inputValue())
  await maker.getByRole('button', { name: 'Close' }).click()

  const visitor = await (await browser.newContext()).newPage()
  await visitor.goto('/login')
  await expect(visitor.getByLabel('Username')).toBeVisible()
  await expect(visitor.getByText(/demo/i)).toHaveCount(0)

  await visitor.goto(pathname + search)
  await visitor.getByRole('button', { name: 'Union Registrar' }).click()
  await expect(visitor.getByText(/^Demo, as Union Registrar:/)).toBeVisible()
  await visitor.goto('/reference/trainings')
  await visitor.getByRole('button', { name: 'New training' }).click()
  const dialog = visitor.getByRole('dialog')
  await dialog.getByLabel('Name').fill(unique('Demo training'))
  await dialog.getByRole('button', { name: 'Create' }).click()
  await expect(dialog.getByRole('alert')).toContainText('This is a demo')

  await page.reload()
  const row = page.getByRole('row').filter({ hasText: label })
  await expect(row.getByText('Works')).toBeVisible()
  await expect(row.getByRole('cell').nth(3)).toContainText(/^1/)
  await row.getByRole('button', { name: `Turn off the link for ${label}` }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Turn off' }).click()
  await expect(row.getByText('Turned off')).toBeVisible()

  await visitor.goto('/farmers')
  await expect(visitor).toHaveURL(/\/login$/)
  await visitor.goto(pathname + search)
  await expect(visitor.getByRole('alert')).toContainText('This demo link does not work')
  await visitor.context().close()
})

test('choosing Kinyarwanda: the page, the refusal from the backend and the next visit are in Kinyarwanda', async ({
  page,
}) => {
  await page.goto('/login')
  await page.getByRole('combobox', { name: 'Language' }).selectOption({ label: 'Kinyarwanda' })
  await expect(page.getByRole('heading', { name: 'Kwinjira' })).toBeVisible()
  // The whole page is drawn again; someone using the keyboard must still be on the language list.
  await expect(page.getByRole('combobox', { name: 'Ururimi' })).toBeFocused()

  await page.getByLabel('Izina ryo kwinjira').fill(unique('nobody'))
  await page.getByLabel("Ijambo ry'ibanga", { exact: true }).fill(unique('wrong'))
  await page.getByRole('button', { name: 'Kwinjira', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText("Izina ryo kwinjira cyangwa ijambo ry'ibanga si byo.")

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Kwinjira' })).toBeVisible()
})

test('an unknown address shows "Page not found"', async ({ page }) => {
  await logIn(page, ACCOUNTS.registrar)
  await page.goto('/no-such-page')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
})

test('the backend answers 401 without a token and with an edited one', async () => {
  const anonymous = await Api.anonymous()
  expect((await anonymous.call('GET', '/farmers')).status).toBe(401)
  await anonymous.dispose()

  const registrar = await Api.as(ACCOUNTS.registrar)
  registrar.token = tamper(registrar.token)
  expect((await registrar.call('GET', '/farmers')).status).toBe(401)
  await registrar.dispose()
})

test("a farmer cannot read another farmer's results through the API (403)", async () => {
  const registrar = await Api.as(ACCOUNTS.registrar)
  const found = await registrar.get('/farmers', { name: 'Eric Niyonzima' })
  expect(found.content.length, 'the demo farmer Eric Niyonzima exists').toBeGreaterThan(0)
  const ericId = found.content[0].id
  await registrar.dispose()

  const aline = await Api.as(ACCOUNTS.farmer)
  expect((await aline.call('GET', `/farmers/${ericId}/results`)).status).toBe(403)
  await aline.dispose()
})

test('a name saved in the profile settings shows in the menu, also after a new visit', async ({ page }) => {
  await logIn(page, ACCOUNTS.finance)
  await openUserMenu(page)
  await page.getByRole('link', { name: 'Profile settings' }).click()

  const save = async (name) => {
    await page.getByLabel('Full name').fill(name)
    await page.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.getByText('Your profile has been saved.').last()).toBeVisible()
  }
  await save('Uwase Aline')
  try {
    await page.reload()
    await expect(page.getByRole('button', { name: /^Your account/ })).toContainText('Uwase Aline')
  } finally {
    await save('')
  }
  await expect(page.getByRole('button', { name: /^Your account/ })).toContainText(ACCOUNTS.finance)
})

test('on a low screen the menu scrolls above its button, and the user menu stays open for a new language', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 560 })
  await logIn(page, ACCOUNTS.admin)

  const button = await page.getByRole('button', { name: 'Collapse menu' }).boundingBox()
  expect(button.y + button.height).toBeLessThanOrEqual(560)
  const last = mainMenu(page).getByRole('link').last()
  await last.scrollIntoViewIfNeeded()
  const link = await last.boundingBox()
  expect(link.y + link.height).toBeLessThanOrEqual(button.y)

  await openUserMenu(page)
  await page.getByRole('combobox', { name: 'Language' }).selectOption({ label: 'Français' })
  await expect(page.getByRole('combobox', { name: 'Langue' })).toBeFocused()
  await expect(page.getByRole('button', { name: 'Se déconnecter' })).toBeVisible()
})

test('a page opened from the menu has the focus on its heading and its name in the browser tab', async ({ page }) => {
  await logIn(page, ACCOUNTS.registrar)
  await expect(page).toHaveTitle('Dashboard · ACMS')
  for (const name of ['Farmers', 'Offerings', 'Seasons']) {
    await mainMenu(page).getByRole('link', { name, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name })).toBeFocused()
    await expect(page).toHaveTitle(`${name} · ACMS`)
  }
})

test('the search at the top opens a page by its name: with the keyboard, and on a phone', async ({ page }) => {
  await logIn(page, ACCOUNTS.registrar)
  const field = page.getByRole('combobox', { name: 'Search a page or action…' })
  await page.keyboard.press('Control+k')
  await expect(field).toBeFocused()
  await field.pressSequentially('register')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/farmers\/new$/)

  // Before anything is typed, the search lists what was found last time.
  await page.keyboard.press('Control+k')
  const recent = page.getByRole('listbox', { name: 'Recent searches' })
  await expect(recent.getByRole('option')).toHaveText([/^Register farmer/])
  await page.keyboard.press('Escape')

  await page.setViewportSize({ width: 375, height: 700 })
  await expect(field).toBeHidden()
  await page.getByRole('button', { name: 'Open search' }).click()
  await expect(field).toBeFocused()
  await field.fill('cooperatives')
  await page.getByRole('option', { name: 'Cooperatives Reference data' }).click()
  await expect(page).toHaveURL(/\/reference\/cooperatives$/)
  await expect(field).toBeHidden()
})

test('in Kinyarwanda, the search also finds a page by its English or French name', async ({ page }) => {
  await logIn(page, ACCOUNTS.registrar)
  await page.evaluate(() => localStorage.setItem('acms.language', 'rw'))
  await page.reload()
  const field = page.locator('#feature-list, header [role=combobox]').first()
  for (const word of ['seasons', 'saisons', 'ibihembwe']) {
    await field.fill(word)
    await expect(page.locator('#feature-list').getByRole('option').first()).toContainText('Ibihembwe')
  }
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/seasons$/)
})

test('a profile picture is made small, saved and shown again after a reload, and can be removed', async ({ page }) => {
  await logIn(page, ACCOUNTS.registrar)
  await page.goto('/account')
  // A real picture of 900 x 600 pixels: this page itself.
  const large = await page.screenshot({ clip: { x: 0, y: 0, width: 900, height: 600 } })
  const chooser = page.getByLabel('Profile picture', { exact: true })
  await chooser.setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: large })
  await expect(page.getByText('The profile picture has been saved.')).toBeVisible()

  await page.reload()
  const picture = page.locator('main img[src^="data:image/jpeg"]')
  await expect(picture).toBeVisible()
  expect(await picture.evaluate((image) => [image.naturalWidth, image.naturalHeight])).toEqual([256, 256])
  await expect(page.locator('header img[src^="data:image/jpeg"]')).toBeVisible()

  await chooser.setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('no picture') })
  await expect(
    page.getByText('This file could not be opened as a picture. Choose a JPEG or PNG picture.'),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Remove picture' }).click()
  await expect(page.getByText('The profile picture has been removed.')).toBeVisible()
  await expect(picture).toHaveCount(0)
})
