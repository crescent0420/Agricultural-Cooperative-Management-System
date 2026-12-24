import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Alert } from './Alert'
import { Pagination } from './Pagination'
import { Select } from './Select'
import { TextField } from './TextField'

// Project rule (6 Nov 2026): hints grey, warnings yellow, errors red, in fields and in message boxes.
describe('message colours', () => {
  it('shows a field hint grey, a warning yellow and an error red, all read with the field', () => {
    render(
      <TextField label="Hectares" hint="Up to 2 decimals." warning="Locked: farmers enrolled." error="Too large." />,
    )
    const field = screen.getByLabelText('Hectares')
    expect(screen.getByText('Up to 2 decimals.')).toHaveClass('text-muted')
    expect(screen.getByText('Locked: farmers enrolled.').closest('p')).toHaveClass('text-warning')
    expect(screen.getByText('Too large.').closest('p')).toHaveClass('text-danger')
    expect(field).toHaveAccessibleDescription('Up to 2 decimals. Locked: farmers enrolled. Too large.')
    expect(field).toHaveAttribute('aria-invalid', 'true')
  })

  it('gives a dropdown the same yellow warning', () => {
    render(
      <Select label="Programme" warning="Choose a district first.">
        <option value="">All programmes</option>
      </Select>,
    )
    expect(screen.getByText('Choose a district first.').closest('p')).toHaveClass('text-warning')
    expect(screen.getByLabelText('Programme')).toHaveAccessibleDescription('Choose a district first.')
    expect(screen.getByLabelText('Programme')).not.toHaveAttribute('aria-invalid')
  })

  it('colours warning boxes yellow and error boxes red', () => {
    render(
      <>
        <Alert tone="warning">Retirement is final.</Alert>
        <Alert tone="error">Server unreachable.</Alert>
      </>,
    )
    const [warning, error] = screen.getAllByRole('alert')
    expect(warning).toHaveClass('text-warning', 'border-accent-500')
    expect(warning).toHaveTextContent('⚠')
    expect(error).toHaveClass('text-danger')
    expect(error).toHaveTextContent('✕')
  })
})

describe('warnings on attempt (project rule, 7 Nov 2026)', () => {
  it('shows a blocked field’s warning only after the user tries it, and lets Tab move on', async () => {
    const { userEvent } = await import('@testing-library/user-event')
    const user = userEvent.setup()
    render(
      <>
        <Select label="Programme" blockedReason="Choose a district first.">
          <option value="">Choose a programme…</option>
        </Select>
        <TextField label="Next" />
      </>,
    )
    const select = screen.getByLabelText('Programme')
    expect(select).toHaveAttribute('aria-disabled', 'true')
    expect(screen.queryByText('Choose a district first.')).not.toBeInTheDocument()

    await user.click(select)
    expect(screen.getByText('Choose a district first.').closest('p')).toHaveClass('text-warning')
    expect(select).toHaveAccessibleDescription('Choose a district first.')

    select.focus()
    await user.tab()
    expect(screen.getByLabelText('Next')).toHaveFocus()
  })

  it('an error is named as the error of its field, for screen readers that read nothing else', () => {
    render(
      <>
        <TextField label="Name" hint="As on the ID" error="Enter a name." />
        <Select label="District" error="Choose a district." />
        <TextField label="Phone" />
      </>,
    )
    expect(screen.getByLabelText('Name')).toHaveAccessibleErrorMessage(/Enter a name\./)
    expect(screen.getByLabelText('District')).toHaveAccessibleErrorMessage(/Choose a district\./)
    expect(screen.getByLabelText('Phone')).not.toHaveAccessibleErrorMessage()
  })

  it('the number of records is said again when it changes, also when nothing is left', () => {
    const page = { page: 0, size: 20, totalPages: 3, totalElements: 56, hasNext: true, hasPrevious: false }
    const { rerender } = render(<Pagination page={page} />)
    const count = screen.getByText('Page 1 of 3 · 56 records')
    expect(count).toHaveAttribute('aria-live', 'polite')
    rerender(<Pagination page={{ ...page, totalPages: 0, totalElements: 0, hasNext: false }} />)
    expect(count).toHaveTextContent(/^0 records$/)
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
  })
})
