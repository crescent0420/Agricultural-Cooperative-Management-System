import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../../api/auth'
import * as referenceApi from '../../api/reference'
import { saveSession } from '../../auth/tokenStore'
import { renderRoute } from '../../test/renderRoute'
import { ROLE_PERMISSIONS } from '../../test/rolePermissions'
import { openUserMenu } from '../../test/userMenu'
import { registrar } from '../../test/users'

vi.mock('../../api/auth')
vi.mock('../../api/reference')

const fieldOfficer = {
  ...registrar,
  id: 5,
  username: 'demo.officer',
  role: 'FIELD_OFFICER',
  districtId: 15,
  permissions: ROLE_PERMISSIONS.FIELD_OFFICER,
}
const farmer = {
  ...registrar,
  id: 7,
  username: 'demo.farmer',
  role: 'FARMER',
  districtId: null,
  farmerId: 1,
  permissions: ROLE_PERMISSIONS.FARMER,
}

function logInAs(user) {
  saveSession('token', 1800)
  vi.mocked(authApi.getCurrentUser).mockResolvedValue(user)
}

describe('AppShell', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(referenceApi.getDistrict).mockResolvedValue({
      id: 15,
      name: 'Huye',
      provinceId: 4,
      provinceName: 'Southern Province',
    })
  })

  it('shows the username, role and district name in the menu at the top', async () => {
    logInAs(fieldOfficer)
    renderRoute('/')
    await openUserMenu(userEvent.setup())
    expect(await screen.findByText('Field Officer · Huye')).toBeInTheDocument()
    expect(screen.getAllByText('demo.officer')).toHaveLength(2)
    expect(referenceApi.getDistrict).toHaveBeenCalledWith(15)
  })

  it('shows the role without a district for Union-wide roles', async () => {
    logInAs({ ...registrar, permissions: ROLE_PERMISSIONS.UNION_REGISTRAR })
    renderRoute('/')
    await openUserMenu(userEvent.setup())
    expect(await screen.findByTestId('role-line')).toHaveTextContent('Union Registrar')
    expect(referenceApi.getDistrict).not.toHaveBeenCalled()
  })

  it("shows the role's menu and marks the current page", async () => {
    logInAs(fieldOfficer)
    renderRoute('/seasons')
    const nav = await screen.findByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Seasons' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'My assigned offerings' })).toBeInTheDocument()
    expect(within(nav).queryByRole('link', { name: 'Users' })).not.toBeInTheDocument()
    // the page itself is downloaded on demand, after the shell
    expect(await screen.findByRole('heading', { level: 1, name: 'Seasons' })).toBeInTheDocument()
  })

  it('shows "Not available to you" when a farmer types the address of a staff page', async () => {
    logInAs(farmer)
    renderRoute('/farmers')
    expect(await screen.findByRole('heading', { name: 'Not available to you' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Farmers' })).not.toBeInTheDocument()
  })

  it('opens the phone menu with the menu button and closes it with Esc', async () => {
    logInAs(fieldOfficer)
    renderRoute('/')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Open menu' }))
    expect(document.getElementById('mobile-menu')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(document.getElementById('mobile-menu')).not.toBeInTheDocument()
  })

  it('keeps the sidebar for the pages only: nothing about the account is in it', async () => {
    logInAs(fieldOfficer)
    renderRoute('/')
    await openUserMenu(userEvent.setup())
    const sidebar = within(document.querySelector('aside'))
    expect(sidebar.getAllByRole('link').length).toBeGreaterThan(0)
    expect(sidebar.queryByText('demo.officer')).not.toBeInTheDocument()
    expect(sidebar.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument()
  })

  it('closes the user menu with Esc, a press elsewhere, or by opening one of its pages', async () => {
    logInAs(fieldOfficer)
    renderRoute('/')
    const user = userEvent.setup()
    await openUserMenu(user)
    const button = screen.getByRole('button', { name: /^Your account/ })
    expect(button).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Escape}')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveFocus()

    await openUserMenu(user)
    await user.click(screen.getByRole('main'))
    expect(button).toHaveAttribute('aria-expanded', 'false')

    await openUserMenu(user)
    await user.click(screen.getByRole('link', { name: 'Profile settings' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Profile settings' })).toBeInTheDocument()
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('logs out from the menu at the top', async () => {
    logInAs(fieldOfficer)
    renderRoute('/')
    const user = userEvent.setup()
    await openUserMenu(user)
    await user.click(screen.getByRole('button', { name: 'Log out' }))
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
    expect(sessionStorage.getItem('acms.session')).toBeNull()
  })

  it('makes the sidebar smaller, keeps the names for screen readers, and remembers it', async () => {
    logInAs(fieldOfficer)
    const { unmount } = renderRoute('/')
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Collapse menu' }))
    expect(screen.getByRole('link', { name: 'Seasons' })).toHaveAttribute('title', 'Seasons')
    unmount()

    renderRoute('/')
    expect(await screen.findByRole('button', { name: 'Expand menu' })).toBeInTheDocument()
  })

  it('switches to dark mode and back, and remembers the choice', async () => {
    logInAs(fieldOfficer)
    renderRoute('/')
    const user = userEvent.setup()
    await openUserMenu(user)
    await user.click(screen.getByRole('button', { name: 'Dark mode' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(localStorage.getItem('acms.theme')).toBe('dark')
    await user.click(screen.getByRole('button', { name: 'Light mode' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
  })

  it('names the photographers in the profile settings, and nowhere else', async () => {
    logInAs(fieldOfficer)
    const { router } = renderRoute('/')
    await screen.findByRole('button', { name: /^Your account/ })
    expect(screen.queryByText('Photo credits')).not.toBeInTheDocument()

    await act(() => router.navigate('/account'))
    expect(await screen.findByText('Photo credits')).toBeInTheDocument()
    expect(screen.getAllByText(/Peace Batuma/)).not.toHaveLength(0)
  })
})
