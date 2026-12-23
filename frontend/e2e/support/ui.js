import { expect } from '@playwright/test'
import { DEMO_PASSWORD } from './env'

/** Logs in through the login page, like a user, and waits for the dashboard. */
export async function logIn(page, username, password = DEMO_PASSWORD) {
  await page.goto('/login')
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Log in' }).click()
  // The dashboard greets a user by name: a farmer by the name in the farmer record, others by their full name or username.
  await expect(page.getByText(/^Welcome, .+ ·/)).toBeVisible()
}

/** Opens the menu at the top right: the profile, the language, light or dark, and Log out. */
export async function openUserMenu(page) {
  await page.getByRole('button', { name: /^Your account/ }).click()
}

export async function logOut(page) {
  await openUserMenu(page)
  await page.getByRole('button', { name: 'Log out' }).click()
}

/** The main menu (desktop width). */
export const mainMenu = (page) => page.getByRole('navigation', { name: 'Main' })
