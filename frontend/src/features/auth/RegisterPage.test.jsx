import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../../api/auth'
import { ApiError } from '../../api/errors'
import { renderRoute } from '../../test/renderRoute'

vi.mock('../../api/auth')

describe('RegisterPage (FR-AUTH-04)', () => {
  beforeEach(() => vi.resetAllMocks())

  async function fill(username, email) {
    renderRoute('/register')
    const user = userEvent.setup()
    if (username) await user.type(await screen.findByLabelText('Username'), username)
    if (email) await user.type(screen.getByLabelText('Email address'), email)
    await user.click(await screen.findByRole('button', { name: 'Create account' }))
    return user
  }

  it('creates the account and says to look at the email', async () => {
    vi.mocked(authApi.register).mockResolvedValue('Account created. Check your email.')
    await fill('uwase', ' uwase@example.test ')
    expect(await screen.findByRole('heading', { name: 'Check your email' })).toBeInTheDocument()
    expect(screen.getByText('Account created. Check your email.')).toBeInTheDocument()
    expect(authApi.register).toHaveBeenCalledWith('uwase', 'uwase@example.test')
  })

  it('asks for both fields before anything is sent', async () => {
    await fill()
    expect(await screen.findByText('Choose a username.')).toBeInTheDocument()
    expect(screen.getByText('Enter your email address.')).toBeInTheDocument()
    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('explains a username or an address that cannot be right', async () => {
    await fill('Uwase Aline', 'uwase@example')
    expect(
      await screen.findByText('Use 3 to 50 lowercase letters, digits, dots, underscores or hyphens.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('shows why the backend refused, and keeps what was typed', async () => {
    vi.mocked(authApi.register).mockRejectedValue(new ApiError(409, 'This username is already in use.'))
    await fill('uwase', 'uwase@example.test')
    expect(await screen.findByRole('alert')).toHaveTextContent('This username is already in use.')
    expect(screen.getByLabelText('Username')).toHaveValue('uwase')
  })
})
