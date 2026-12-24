import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../../api/auth'
import { ApiError } from '../../api/errors'
import { USERS } from '../../test/farmers'
import { renderRoute } from '../../test/renderRoute'

vi.mock('../../api/auth')

describe('DemoPage (BR-33)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(authApi.getDemoRoles).mockResolvedValue(['FARMER', 'UNION_REGISTRAR'])
  })

  it('opens the demo in the chosen role, says so above the page, and leaves it again', async () => {
    vi.mocked(authApi.openDemo).mockResolvedValue({ accessToken: crypto.randomUUID(), expiresIn: 1800 })
    vi.mocked(authApi.getCurrentUser).mockResolvedValue({ ...USERS.registrar, demo: true })
    renderRoute('/demo?token=abc')
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Union Registrar' }))

    expect(authApi.getDemoRoles).toHaveBeenCalledWith('abc')
    expect(authApi.openDemo).toHaveBeenCalledWith('abc', 'UNION_REGISTRAR')
    expect(await screen.findByText(/^Demo, as Union Registrar: you can look at everything/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Leave the demo' }))
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  })

  it('says why a link does not work, and offers no role', async () => {
    vi.mocked(authApi.getDemoRoles).mockRejectedValue(new ApiError(400, 'This demo link does not work (any more).'))
    renderRoute('/demo?token=old')
    expect(await screen.findByRole('alert')).toHaveTextContent('This demo link does not work (any more).')
    expect(screen.queryByRole('button', { name: 'Farmer' })).not.toBeInTheDocument()
  })

  it('says when the token is missing from the address', async () => {
    renderRoute('/demo')
    expect(await screen.findByRole('alert')).toHaveTextContent('This link is incomplete.')
    expect(authApi.getDemoRoles).not.toHaveBeenCalled()
  })
})
