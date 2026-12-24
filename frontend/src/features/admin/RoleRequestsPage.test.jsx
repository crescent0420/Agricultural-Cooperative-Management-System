import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/errors'
import * as referenceApi from '../../api/reference'
import * as roleRequestsApi from '../../api/roleRequests'
import { huye, logInAs, musanze, USERS } from '../../test/farmers'
import { paged } from '../../test/paged'
import { renderRoute } from '../../test/renderRoute'

vi.mock('../../api/auth')
vi.mock('../../api/reference')
vi.mock('../../api/roleRequests')

const request = {
  id: 3,
  userId: 22,
  username: 'mugabo',
  fullName: 'Mugabo Jean',
  previousRole: 'FARMER',
  requestedRole: 'FIELD_OFFICER',
  districtId: huye.id,
  districtName: huye.name,
  reason: 'I moved to Huye',
  status: 'PENDING',
  denialReason: null,
  decidedBy: null,
  decidedAt: null,
  createdAt: '2026-12-24T09:00:00Z',
}

describe('RoleRequestsPage (BR-32)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    logInAs(USERS.admin)
    vi.mocked(referenceApi.listDistricts).mockResolvedValue(paged([huye, musanze]))
    vi.mocked(roleRequestsApi.listRoleRequests).mockResolvedValue(paged([request]))
  })

  async function open() {
    renderRoute('/admin/role-requests')
    const table = await screen.findByRole('table', { name: 'Role requests' })
    await within(table).findByText('I moved to Huye')
    return userEvent.setup()
  }

  it('shows the waiting requests, their number in the menu, and approves one with its district', async () => {
    const user = await open()
    expect(screen.getByText('Field Officer · Huye')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Role requests 1 waiting' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Approve' }))
    const dialog = screen.getByRole('dialog', { name: "Approve mugabo's request?" })
    await waitFor(() => expect(within(dialog).getByLabelText('District')).toHaveDisplayValue('Huye'))
    expect(within(dialog).queryByLabelText('Role')).not.toBeInTheDocument()
    vi.mocked(roleRequestsApi.approveRoleRequest).mockResolvedValue({ ...request, status: 'APPROVED' })
    await user.click(within(dialog).getByRole('button', { name: 'Approve' }))
    expect(await screen.findByText('mugabo is now Field Officer')).toBeInTheDocument()
    expect(roleRequestsApi.approveRoleRequest).toHaveBeenCalledWith(3, { districtId: huye.id, farmerId: null })
  })

  it('selects the asked district even when the districts arrive after the dialog has opened', async () => {
    let arrive
    vi.mocked(referenceApi.listDistricts).mockReturnValue(new Promise((resolve) => (arrive = resolve)))
    const user = await open()
    await user.click(screen.getByRole('button', { name: 'Approve' }))
    expect(screen.getByLabelText('District')).toBeDisabled()
    arrive(paged([musanze, huye]))
    await waitFor(() => expect(screen.getByLabelText('District')).toHaveDisplayValue('Huye'))
  })

  it('denies only with a reason, and shows why the backend refused', async () => {
    const user = await open()
    await user.click(screen.getByRole('button', { name: 'Deny' }))
    const dialog = screen.getByRole('dialog', { name: "Deny mugabo's request?" })
    await user.click(within(dialog).getByRole('button', { name: 'Deny' }))
    expect(await within(dialog).findByText('Give the reason.')).toBeInTheDocument()
    expect(roleRequestsApi.denyRoleRequest).not.toHaveBeenCalled()

    await user.type(within(dialog).getByLabelText('Reason'), 'Enough officers')
    vi.mocked(roleRequestsApi.denyRoleRequest).mockRejectedValueOnce(new ApiError(409, 'Already decided.'))
    await user.click(within(dialog).getByRole('button', { name: 'Deny' }))
    expect(await within(dialog).findByText('Already decided.')).toBeInTheDocument()

    vi.mocked(roleRequestsApi.denyRoleRequest).mockResolvedValue({ ...request, status: 'DENIED' })
    await user.click(within(dialog).getByRole('button', { name: 'Deny' }))
    expect(await screen.findByText('The request has been denied.')).toBeInTheDocument()
    expect(roleRequestsApi.denyRoleRequest).toHaveBeenLastCalledWith(3, 'Enough officers')
  })

  it("has no buttons for the administrator's own request, and shows earlier decisions", async () => {
    vi.mocked(roleRequestsApi.listRoleRequests).mockResolvedValue(
      paged([
        { ...request, id: 4, userId: USERS.admin.id },
        {
          ...request,
          id: 2,
          status: 'DENIED',
          denialReason: 'No place',
          decidedBy: 'chief',
          decidedAt: request.createdAt,
        },
      ]),
    )
    renderRoute('/admin/role-requests?status=ALL')
    expect(await screen.findByText('Your own request: another administrator must decide.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument()
    expect(screen.getByText('No place')).toBeInTheDocument()
    expect(roleRequestsApi.listRoleRequests).toHaveBeenCalledWith(expect.not.objectContaining({ status: 'ALL' }))
  })

  it('is not available to a Union Registrar', async () => {
    logInAs(USERS.registrar)
    renderRoute('/admin/role-requests')
    expect(await screen.findByRole('heading', { name: 'Not available to you' })).toBeInTheDocument()
    expect(roleRequestsApi.listRoleRequests).not.toHaveBeenCalled()
  })
})
