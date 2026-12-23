import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../../api/auth'
import { ApiError } from '../../api/errors'
import { renderRoute } from '../../test/renderRoute'

vi.mock('../../api/auth')

const SAME_FOR_EVERYONE = 'If an account uses this email address, a link to choose a new password is on its way.'

describe('Forgot password page', () => {
  beforeEach(() => vi.resetAllMocks())

  it('is one press away from the login page', async () => {
    renderRoute('/login')
    await userEvent.setup().click(screen.getByRole('link', { name: 'Forgot your password?' }))
    expect(await screen.findByRole('heading', { name: 'Forgot your password?' })).toBeInTheDocument()
  })

  it('refuses an empty or wrong address before calling the backend', async () => {
    renderRoute('/forgot-password')
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Send the link' }))
    expect(await screen.findByText('Enter your email address.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Email address'), 'not-an-address')
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument()
    expect(authApi.forgotPassword).not.toHaveBeenCalled()
  })

  it("sends the address without spaces and shows the backend's answer", async () => {
    vi.mocked(authApi.forgotPassword).mockResolvedValue(SAME_FOR_EVERYONE)
    renderRoute('/forgot-password')
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Email address'), ' aline@example.test ')
    await user.click(screen.getByRole('button', { name: 'Send the link' }))

    expect(await screen.findByRole('heading', { name: 'Check your email' })).toBeInTheDocument()
    expect(screen.getByText(SAME_FOR_EVERYONE)).toBeInTheDocument()
    expect(authApi.forgotPassword).toHaveBeenCalledExactlyOnceWith('aline@example.test')
  })

  it('keeps the form and shows the reason when the backend cannot be reached', async () => {
    vi.mocked(authApi.forgotPassword).mockRejectedValue(new ApiError(0, 'The server cannot be reached.'))
    renderRoute('/forgot-password')
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Email address'), 'aline@example.test')
    await user.click(screen.getByRole('button', { name: 'Send the link' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('The server cannot be reached.')
    expect(screen.getByLabelText('Email address')).toHaveValue('aline@example.test')
  })
})
