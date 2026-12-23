import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../../api/auth'
import * as picturesApi from '../../api/pictures'
import { ApiError } from '../../api/errors'
import { saveSession } from '../../auth/tokenStore'
import { renderRoute } from '../../test/renderRoute'
import { openUserMenu } from '../../test/userMenu'
import { registrar } from '../../test/users'
import { squarePicture } from '../../utils/squarePicture'

vi.mock('../../api/auth')
vi.mock('../../api/reference')
vi.mock('../../api/pictures')
vi.mock('../../utils/squarePicture')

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

  it('adds a picture, shows it here and in the menu, and removes it again', async () => {
    const user = await openAs(registrar)
    expect(screen.queryByRole('button', { name: 'Remove picture' })).not.toBeInTheDocument()
    const small = new Blob(['small'], { type: 'image/jpeg' })
    vi.mocked(squarePicture).mockResolvedValue(small)
    vi.mocked(picturesApi.getPicture).mockResolvedValue(small)
    vi.mocked(authApi.getCurrentUser).mockResolvedValue({ ...registrar, pictureId: 8 })

    await user.upload(screen.getByLabelText('Profile picture'), new File(['large'], 'me.png', { type: 'image/png' }))
    expect(await screen.findByText('The profile picture has been saved.')).toBeInTheDocument()
    expect(picturesApi.savePicture).toHaveBeenCalledWith(null, small)
    await waitFor(() => expect(document.querySelectorAll('img[src^="data:image/jpeg"]')).toHaveLength(2))

    vi.mocked(authApi.getCurrentUser).mockResolvedValue({ ...registrar, pictureId: null })
    await user.click(screen.getByRole('button', { name: 'Remove picture' }))
    expect(await screen.findByText('The profile picture has been removed.')).toBeInTheDocument()
    expect(document.querySelectorAll('img[src^="data:image/jpeg"]')).toHaveLength(0)
  })

  it('says when a file is no picture, and shows why the backend refused one', async () => {
    const user = await openAs(registrar)
    const file = new File(['x'], 'x.png', { type: 'image/png' })
    vi.mocked(squarePicture).mockRejectedValueOnce(new Error('no picture'))
    await user.upload(screen.getByLabelText('Profile picture'), file)
    expect(await screen.findByText(/could not be opened as a picture/)).toBeInTheDocument()
    expect(picturesApi.savePicture).not.toHaveBeenCalled()

    vi.mocked(squarePicture).mockResolvedValue(new Blob(['small']))
    vi.mocked(picturesApi.savePicture).mockRejectedValue(new ApiError(413, 'The file is too large.'))
    await user.upload(screen.getByLabelText('Profile picture'), file)
    expect(await screen.findByText('The file is too large.')).toBeInTheDocument()
  })

  it('asks for another email address with the password, and shows a refusal at its field', async () => {
    const user = await openAs(registrar)
    await user.click(screen.getByRole('button', { name: 'Change email address' }))
    await user.type(screen.getByLabelText('New email address'), 'new@example.test')
    await user.click(screen.getByRole('button', { name: 'Send the link' }))
    expect(await screen.findByText('Enter your current password.')).toBeInTheDocument()
    expect(authApi.requestEmailChange).not.toHaveBeenCalled()

    const secret = crypto.randomUUID()
    await user.type(screen.getByLabelText('Current password'), secret)
    vi.mocked(authApi.requestEmailChange).mockRejectedValueOnce(
      new ApiError(409, 'Email address is already in use.', [
        { field: 'newEmail', message: 'Email address is already in use.' },
      ]),
    )
    await user.click(screen.getByRole('button', { name: 'Send the link' }))
    expect(await screen.findByText('Email address is already in use.')).toBeInTheDocument()

    vi.mocked(authApi.requestEmailChange).mockResolvedValue('Open the link we sent to the new address.')
    await user.click(screen.getByRole('button', { name: 'Send the link' }))
    expect(await screen.findByText('Open the link we sent to the new address.')).toBeInTheDocument()
    expect(authApi.requestEmailChange).toHaveBeenLastCalledWith('new@example.test', secret)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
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
