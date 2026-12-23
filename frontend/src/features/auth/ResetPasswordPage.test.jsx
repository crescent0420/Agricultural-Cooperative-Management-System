import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../../api/auth'
import { ApiError } from '../../api/errors'
import { renderRoute } from '../../test/renderRoute'

vi.mock('../../api/auth')

const fresh = () => `new-${crypto.randomUUID()}`

async function choose(first, second = first) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('New password'), first)
  await user.type(screen.getByLabelText('Confirm new password'), second)
  await user.click(screen.getByRole('button', { name: 'Save new password' }))
}

describe('Reset password page (the link in the email)', () => {
  beforeEach(() => vi.resetAllMocks())

  it("saves the new password with the link's token and leads to the login page", async () => {
    vi.mocked(authApi.resetPassword).mockResolvedValue('Your password has been changed. You can now log in.')
    renderRoute('/reset-password?token=abc123')
    const chosen = fresh()
    await choose(chosen)

    expect(await screen.findByRole('heading', { name: 'Your password is changed' })).toBeInTheDocument()
    expect(authApi.resetPassword).toHaveBeenCalledExactlyOnceWith('abc123', chosen)
    expect(screen.getByRole('link', { name: 'Go to log in' })).toHaveAttribute('href', '/login')
  })

  it('refuses a short password and two different ones before calling the backend', async () => {
    renderRoute('/reset-password?token=abc123')
    await choose('short', 'other')
    expect(await screen.findByText('Use at least 12 characters.')).toBeInTheDocument()
    expect(screen.getByText('The two new passwords do not match.')).toBeInTheDocument()
    expect(authApi.resetPassword).not.toHaveBeenCalled()
  })

  it("shows the backend's refusal of a used or expired link, with a way to get a new one", async () => {
    vi.mocked(authApi.resetPassword).mockRejectedValue(
      new ApiError(400, 'This link is invalid, already used or expired.'),
    )
    renderRoute('/reset-password?token=used')
    await choose(fresh())
    expect(await screen.findByRole('alert')).toHaveTextContent('This link is invalid, already used or expired.')
    expect(screen.getByRole('link', { name: 'Ask for a new link' })).toHaveAttribute('href', '/forgot-password')
  })

  it('says the link is incomplete, without a form, when there is no token', async () => {
    renderRoute('/reset-password')
    expect(await screen.findByText(/This link is incomplete/)).toBeInTheDocument()
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument()
  })
})
