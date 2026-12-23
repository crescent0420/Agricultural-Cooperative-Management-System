import { screen } from '@testing-library/react'

/** Opens the menu at the top right, which holds the profile, the language, light or dark, and Log out. */
export async function openUserMenu(user) {
  await user.click(await screen.findByRole('button', { name: /^Your account/ }))
}
