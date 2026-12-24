import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/errors'
import * as referenceApi from '../../api/reference'
import { huye, logInAs, musanze, USERS } from '../../test/farmers'
import { paged } from '../../test/paged'
import { renderRoute } from '../../test/renderRoute'

vi.mock('../../api/auth')
vi.mock('../../api/reference')

const soilCare = { id: 1, name: 'Soil care' }
const maize = { id: 4, name: 'Maize', districtId: huye.id, districtName: 'Huye', prerequisites: [soilCare] }
const beans = { id: 5, name: 'Beans', districtId: huye.id, districtName: 'Huye', prerequisites: [] }

describe('Crop programmes and trainings (FR-REF-04, FR-REF-06)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(referenceApi.listDistricts).mockResolvedValue(paged([huye, musanze]))
    vi.mocked(referenceApi.getDistrict).mockResolvedValue(huye)
    vi.mocked(referenceApi.listProgrammes).mockResolvedValue(paged([maize, beans]))
    vi.mocked(referenceApi.listTrainings).mockResolvedValue(paged([soilCare]))
  })

  it('lists crop programmes with their trainings, and those of one district', async () => {
    logInAs(USERS.registrar)
    renderRoute('/reference/programmes')
    const row = (await screen.findByRole('link', { name: 'Maize' })).closest('tr')
    expect(within(row).getByText('Soil care')).toBeInTheDocument()
    expect(screen.getByText('None')).toBeInTheDocument()

    await userEvent.setup().selectOptions(screen.getByLabelText('District'), 'Musanze')
    await waitFor(() => expect(referenceApi.listProgrammes).toHaveBeenLastCalledWith(expect.anything(), musanze.id))
  })

  it('the Registrar creates a crop programme; a name that exists is refused in the dialog', async () => {
    logInAs(USERS.registrar)
    renderRoute('/reference/programmes')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'New crop programme' }))
    const dialog = screen.getByRole('dialog', { name: 'New crop programme' })
    await user.type(within(dialog).getByLabelText('Name'), 'Coffee')
    await user.selectOptions(within(dialog).getByLabelText('District'), 'Huye')
    vi.mocked(referenceApi.createProgramme).mockRejectedValueOnce(new ApiError(409, 'Already exists.'))
    await user.click(within(dialog).getByRole('button', { name: 'Create' }))
    expect(await within(dialog).findByText('Already exists.')).toBeInTheDocument()

    vi.mocked(referenceApi.createProgramme).mockResolvedValue({ ...beans, name: 'Coffee' })
    await user.click(within(dialog).getByRole('button', { name: 'Create' }))
    expect(await screen.findByText('Crop programme Coffee created')).toBeInTheDocument()
    expect(referenceApi.createProgramme).toHaveBeenLastCalledWith('Coffee', huye.id)
  })

  it('the Registrar creates and renames a training', async () => {
    logInAs(USERS.registrar)
    renderRoute('/reference/trainings')
    const user = userEvent.setup()
    vi.mocked(referenceApi.createTraining).mockResolvedValue({ id: 2, name: 'Pest control' })
    await user.click(await screen.findByRole('button', { name: 'New training' }))
    await user.type(within(screen.getByRole('dialog')).getByLabelText('Name'), 'Pest control')
    await user.click(screen.getByRole('button', { name: 'Create' }))
    expect(await screen.findByText('Training Pest control created')).toBeInTheDocument()

    vi.mocked(referenceApi.renameTraining).mockResolvedValue({ id: 1, name: 'Soil health' })
    await user.click(screen.getByRole('button', { name: 'Rename Soil care' }))
    const name = within(screen.getByRole('dialog', { name: 'Rename Soil care' })).getByLabelText('Name')
    expect(name).toHaveValue('Soil care')
    await user.clear(name)
    await user.type(name, 'Soil health')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Training renamed to Soil health')).toBeInTheDocument()
    expect(referenceApi.renameTraining).toHaveBeenCalledWith(1, 'Soil health')
  })

  it('a Field Officer reads both lists without buttons to change them', async () => {
    logInAs(USERS.officer)
    renderRoute('/reference/trainings')
    expect(await screen.findByRole('cell', { name: 'Soil care' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /New|Rename/ })).not.toBeInTheDocument()
  })
})
