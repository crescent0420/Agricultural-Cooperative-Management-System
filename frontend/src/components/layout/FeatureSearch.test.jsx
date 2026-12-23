import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../../api/auth'
import { saveSession } from '../../auth/tokenStore'
import { renderRoute } from '../../test/renderRoute'
import { ROLE_PERMISSIONS } from '../../test/rolePermissions'
import { registrar } from '../../test/users'

vi.mock('../../api/auth')
vi.mock('../../api/reference')

describe('FeatureSearch', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    saveSession('token', 1800)
    vi.mocked(authApi.getCurrentUser).mockResolvedValue({
      ...registrar,
      permissions: ROLE_PERMISSIONS.UNION_REGISTRAR,
    })
  })

  it('opens with Ctrl K; the arrow keys choose and Enter opens the page', async () => {
    const { router } = renderRoute('/')
    const field = await screen.findByRole('combobox', { name: 'Search a page or action…' })
    const user = userEvent.setup()
    await user.keyboard('{Control>}k{/Control}')
    expect(field).toHaveFocus()

    await user.type(field, 'profile set')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    await user.clear(field)
    await user.type(field, 'seasons')
    await user.keyboard('{ArrowDown}{ArrowUp}{Enter}')
    expect(router.state.location.pathname).toBe('/seasons')
    expect(field).toHaveValue('')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('opens the page that is clicked', async () => {
    const { router } = renderRoute('/')
    const user = userEvent.setup()
    await user.type(await screen.findByRole('combobox', { name: 'Search a page or action…' }), 'profile set')
    await user.click(screen.getByRole('option', { name: /Profile settings/ }))
    expect(router.state.location.pathname).toBe('/account')
  })

  it('lists the pages found before, newest first, until they are cleared', async () => {
    const { router } = renderRoute('/')
    const field = await screen.findByRole('combobox', { name: 'Search a page or action…' })
    const user = userEvent.setup()
    await user.click(field)
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(screen.getByText('The pages you open from here will be listed here next time.')).toBeInTheDocument()

    await user.type(field, 'seasons{Enter}')
    await user.type(field, 'profile set{Enter}')
    await user.type(field, 'seasons{Enter}')
    await user.click(field)
    const list = screen.getByRole('listbox', { name: 'Recent searches' })
    expect(
      within(list)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual([expect.stringMatching(/^Seasons/), expect.stringMatching(/^Profile settings/)])
    await user.keyboard('{ArrowDown}{Enter}')
    expect(router.state.location.pathname).toBe('/account')

    await user.click(field)
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(within(screen.getByRole('listbox', { name: 'Recent searches' })).queryAllByRole('option')).toHaveLength(0)
    expect(field).toHaveFocus()
  })

  it('never lists a page the user may no longer open, or the searches of someone else', async () => {
    localStorage.setItem('acms.recent-searches.2', JSON.stringify(['/admin/users', '/seasons']))
    localStorage.setItem('acms.recent-searches.3', JSON.stringify(['/farmers']))
    renderRoute('/')
    await userEvent.setup().click(await screen.findByRole('combobox', { name: 'Search a page or action…' }))
    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(screen.getByRole('option', { name: /Seasons/ })).toBeInTheDocument()
  })

  it('says when nothing is found, and closes with Esc', async () => {
    renderRoute('/')
    const field = await screen.findByRole('combobox', { name: 'Search a page or action…' })
    const user = userEvent.setup()
    await user.type(field, 'zzz')
    expect(screen.getByText('Nothing found. Try another word.')).toBeInTheDocument()
    await user.keyboard('{Enter}{Escape}')
    expect(field).toHaveAttribute('aria-expanded', 'false')
  })
})
