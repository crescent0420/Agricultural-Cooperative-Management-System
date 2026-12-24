import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { Dialog } from './Dialog'

function Page() {
  const [open, setOpen] = useState(false)
  const [count, setCount] = useState(0)
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      <Dialog open={open} title="Payment" onClose={() => setOpen(false)} footer={<button>Save</button>}>
        <input aria-label="Amount" />
        <input aria-label="Reference" onChange={() => setCount(count + 1)} />
      </Dialog>
    </>
  )
}

describe('Dialog (URD NFR-08)', () => {
  it('keeps the Tab key inside, and gives the focus back when Esc closes it', async () => {
    render(<Page />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByLabelText('Amount')).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()
    await user.tab()
    expect(screen.getByLabelText('Amount')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus()
  })

  it('leaves the focus where the user types when the page behind it changes', async () => {
    render(<Page />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await user.type(screen.getByLabelText('Reference'), 'MM-1')
    expect(screen.getByLabelText('Reference')).toHaveFocus()
    expect(screen.getByLabelText('Reference')).toHaveValue('MM-1')
  })
})
