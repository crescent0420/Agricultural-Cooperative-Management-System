import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as demoLinksApi from '../../api/demoLinks'
import { ApiError } from '../../api/errors'
import { logInAs, USERS } from '../../test/farmers'
import { paged } from '../../test/paged'
import { renderRoute } from '../../test/renderRoute'

vi.mock('../../api/auth')
vi.mock('../../api/demoLinks')

const link = {
  id: 4,
  label: 'Interview',
  token: null,
  createdAt: '2026-12-24T09:00:00Z',
  createdBy: 'demo.admin',
  expiresAt: '2026-12-31T09:00:00Z',
  turnedOffAt: null,
  working: true,
  timesOpened: 3,
  lastOpenedAt: '2026-12-24T10:00:00Z',
}

describe('DemoLinksPage (BR-33)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    logInAs(USERS.admin)
    vi.mocked(demoLinksApi.listDemoLinks).mockResolvedValue(
      paged([
        link,
        { ...link, id: 3, label: 'Old one', working: false },
        { ...link, id: 2, label: 'Stopped one', working: false, turnedOffAt: link.createdAt },
      ]),
    )
  })

  async function open() {
    renderRoute('/admin/demo-links')
    await screen.findByRole('cell', { name: 'Interview' })
    return userEvent.setup()
  }

  it('makes a link, shows it once and copies it', async () => {
    const user = await open()
    await user.click(screen.getByRole('button', { name: 'Make a demo link' }))
    let dialog = screen.getByRole('dialog', { name: 'Make a demo link' })
    await user.click(within(dialog).getByRole('button', { name: 'Make the link' }))
    expect(await within(dialog).findByText('Say who the link is for.')).toBeInTheDocument()
    expect(demoLinksApi.createDemoLink).not.toHaveBeenCalled()

    vi.mocked(demoLinksApi.createDemoLink).mockResolvedValue({ ...link, label: 'A friend', token: 'abc-1' })
    await user.type(within(dialog).getByLabelText('Who is it for?'), ' A friend ')
    await user.selectOptions(within(dialog).getByLabelText('How long does it work?'), '30 days')
    await user.click(within(dialog).getByRole('button', { name: 'Make the link' }))

    dialog = await screen.findByRole('dialog', { name: 'The demo link is ready' })
    expect(demoLinksApi.createDemoLink).toHaveBeenCalledWith({ label: 'A friend', days: 30 })
    const address = `${window.location.origin}/demo?token=abc-1`
    expect(within(dialog).getByLabelText('Link for A friend')).toHaveValue(address)
    await user.click(within(dialog).getByRole('button', { name: 'Copy the link' }))
    expect(await within(dialog).findByText('Copied. Paste it in a message.')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe(address)
  })

  it('shows the state of each link, and turns off one that works after asking', async () => {
    const user = await open()
    expect(screen.getByText('Works')).toBeInTheDocument()
    expect(screen.getByText('Ended')).toBeInTheDocument()
    expect(screen.getByText('Turned off')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Turn off the link/ })).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Turn off the link for Interview' }))
    const dialog = screen.getByRole('dialog', { name: 'Turn off this demo link?' })
    expect(demoLinksApi.turnOffDemoLink).not.toHaveBeenCalled()
    vi.mocked(demoLinksApi.turnOffDemoLink).mockRejectedValueOnce(new ApiError(409, 'Already stopped.'))
    await user.click(within(dialog).getByRole('button', { name: 'Turn off' }))
    expect(await screen.findByText('Already stopped.')).toBeInTheDocument()

    vi.mocked(demoLinksApi.turnOffDemoLink).mockResolvedValue({ ...link, working: false })
    await user.click(screen.getByRole('button', { name: 'Turn off the link for Interview' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Turn off' }))
    expect(await screen.findByText('The demo link has been turned off.')).toBeInTheDocument()
    expect(demoLinksApi.turnOffDemoLink).toHaveBeenCalledWith(4)
  })

  it('says why a link could not be made', async () => {
    const user = await open()
    await user.click(screen.getByRole('button', { name: 'Make a demo link' }))
    vi.mocked(demoLinksApi.createDemoLink).mockRejectedValue(new ApiError(422, 'This system has no demo accounts.'))
    await user.type(screen.getByLabelText('Who is it for?'), 'A friend')
    await user.click(screen.getByRole('button', { name: 'Make the link' }))
    expect(await screen.findByText('This system has no demo accounts.')).toBeInTheDocument()
  })

  it('is not available to a Union Registrar', async () => {
    logInAs(USERS.registrar)
    renderRoute('/admin/demo-links')
    expect(await screen.findByRole('heading', { name: 'Not available to you' })).toBeInTheDocument()
    expect(demoLinksApi.listDemoLinks).not.toHaveBeenCalled()
  })
})
