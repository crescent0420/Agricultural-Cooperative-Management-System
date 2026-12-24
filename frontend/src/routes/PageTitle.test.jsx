import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as permissionsApi from '../api/permissions'
import * as referenceApi from '../api/reference'
import { huye, logInAs, USERS } from '../test/farmers'
import { paged } from '../test/paged'
import { renderRoute } from '../test/renderRoute'

vi.mock('../api/auth')
vi.mock('../api/permissions')
vi.mock('../api/reference')

describe('PageTitle', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    logInAs(USERS.registrar)
    vi.mocked(referenceApi.listDistricts).mockResolvedValue(paged([huye]))
    vi.mocked(permissionsApi.getPermissionMatrix).mockResolvedValue({ byRole: { UNION_REGISTRAR: [] }, rows: [] })
    vi.mocked(referenceApi.listTrainings).mockResolvedValue(paged([]))
  })

  it('names the page in the browser tab, and moves the focus to the heading of a page that a link opens', async () => {
    renderRoute('/reference/districts')
    const user = userEvent.setup()
    await screen.findByRole('heading', { name: 'Reference data' })
    await waitFor(() => expect(document.title).toBe('Reference data · ACMS'))
    expect(document.body).toHaveFocus()

    // A tab under the same heading: the focus stays on the tab.
    await user.click(screen.getByRole('link', { name: 'Trainings' }))
    await screen.findByText('No trainings yet.')
    expect(screen.getByRole('link', { name: 'Trainings' })).toHaveFocus()

    await user.click(screen.getByRole('link', { name: 'Permission matrix' }))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Permission matrix' })).toHaveFocus())
    expect(document.title).toBe('Permission matrix · ACMS')
  })

  it('leaves the focus in a field that asks for it', async () => {
    sessionStorage.clear()
    renderRoute('/register')
    await userEvent.setup().click(await screen.findByRole('link', { name: 'Log in' }))
    await waitFor(() => expect(screen.getByLabelText('Username')).toHaveFocus())
    expect(document.title).toBe('Log in · ACMS')
  })
})
