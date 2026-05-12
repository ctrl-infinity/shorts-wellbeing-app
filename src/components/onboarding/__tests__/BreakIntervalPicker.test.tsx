import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BreakIntervalPicker } from '@/components/onboarding/BreakIntervalPicker'

describe('BreakIntervalPicker', () => {
  it('calls onDone with default 15 interval', async () => {
    const onDone = vi.fn()
    const user = userEvent.setup()

    render(<BreakIntervalPicker onDone={onDone} />)

    await user.click(screen.getByRole('button', { name: /done/i }))

    expect(onDone).toHaveBeenCalledWith(15)
  })

  it('calls onDone with the selected interval', async () => {
    const onDone = vi.fn()
    const user = userEvent.setup()

    render(<BreakIntervalPicker onDone={onDone} />)

    await user.click(screen.getByRole('button', { name: /every 30 minutes/i }))
    await user.click(screen.getByRole('button', { name: /done/i }))

    expect(onDone).toHaveBeenCalledWith(30)
  })

  it('toggles reminder switch aria-checked state', async () => {
    const onDone = vi.fn()
    const user = userEvent.setup()

    render(<BreakIntervalPicker onDone={onDone} />)

    const reminderSwitch = screen.getByRole('switch', { name: /remind me to take a break/i })

    expect(reminderSwitch).toHaveAttribute('aria-checked', 'true')

    await user.click(reminderSwitch)

    expect(reminderSwitch).toHaveAttribute('aria-checked', 'false')
  })
})
