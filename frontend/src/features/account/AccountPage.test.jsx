import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../../api/auth'
import { ApiError } from '../../api/errors'
import { saveSession } from '../../auth/tokenStore'
import { renderRoute } from '../../test/renderRoute'
import { openUserMenu } from '../../test/userMenu'
import { registrar } from '../../test/users'

vi.mock('../../api/auth')
vi.mock('../../api/reference')

async function openAs(user) {
  saveSession('token', 1800)
  vi.mocked(authApi.getCurrentUser).mockResolvedValue(user)
  renderRoute('/account')
  await screen.findByRole('heading', { level: 1, name: 'Profile settings' })
  return userEvent.setup()
}

describe('AccountPage', () => {
  beforeEach(() => vi.resetAllMocks())

  it('shows the account and saves a new name, which the menu at the top then shows', async () => {
    const user = await openAs(registrar)
    expect(screen.getByText('registrar@example.test')).toBeInTheDocument()
    expect(screen.getByText('Email verified')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()

    vi.mocked(authApi.updateAccount).mockResolvedValue({ ...registrar, fullName: 'Uwase Aline' })
    await user.type(screen.getByLabelText('Full name'), ' Uwase Aline ')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Your profile has been saved.')).toBeInTheDocument()
    expect(authApi.updateAccount).toHaveBeenCalledWith(' Uwase Aline ')
    expect(screen.getByLabelText('Full name')).toHaveValue('Uwase Aline')
    expect(screen.getByRole('button', { name: /^Your account/ })).toHaveTextContent('Uwase Aline')
  })

  it('refuses a name that is too long, and shows why the backend refused one', async () => {
    const user = await openAs(registrar)
    await user.click(screen.getByLabelText('Full name'))
    await user.paste('a'.repeat(151))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Use at most 150 characters.')).toBeInTheDocument()
    expect(authApi.updateAccount).not.toHaveBeenCalled()

    vi.mocked(authApi.updateAccount).mockRejectedValue(new ApiError(422, 'Not allowed for this account.'))
    await user.clear(screen.getByLabelText('Full name'))
    await user.type(screen.getByLabelText('Full name'), 'Aline')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Not allowed for this account.')).toBeInTheDocument()
  })

  it("shows a farmer's name without a form: it comes from the farmer record", async () => {
    await openAs({ ...registrar, role: 'FARMER', farmerId: 1, fullName: 'Mugabo Jean' })
    expect(screen.queryByLabelText('Full name')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open my farmer record' })).toHaveAttribute('href', '/my/profile')
  })

  it('chooses the colours in step with the menu, and can follow the device again', async () => {
    const user = await openAs(registrar)
    const colours = screen.getByLabelText('Colours')
    await user.selectOptions(colours, 'Dark')
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')

    await openUserMenu(user)
    await user.click(screen.getByRole('button', { name: 'Light mode' }))
    await waitFor(() => expect(colours).toHaveValue('light'))

    await user.selectOptions(colours, 'Same as this device')
    expect(document.documentElement).not.toHaveAttribute('data-theme')
    expect(localStorage.getItem('acms.theme')).toBeNull()
  })
})
