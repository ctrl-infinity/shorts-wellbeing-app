import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AllSet } from '@/components/onboarding/AllSet'

describe('AllSet', () => {
  it('renders minute label for non-hour interval', () => {
    render(<AllSet breakInterval={30} onStartWatching={vi.fn()} />)

    expect(screen.getByText(/we'll check in every 30 minutes/i)).toBeInTheDocument()
  })

  it('renders 1 hour label for 60 interval', () => {
    render(<AllSet breakInterval={60} onStartWatching={vi.fn()} />)

    expect(screen.getByText(/we'll check in every 1 hour/i)).toBeInTheDocument()
  })

  it('calls onStartWatching when Start watching is clicked', async () => {
    const onStartWatching = vi.fn()
    const user = userEvent.setup()

    render(<AllSet breakInterval={30} onStartWatching={onStartWatching} />)

    await user.click(screen.getByRole('button', { name: /start watching/i }))

    expect(onStartWatching).toHaveBeenCalledTimes(1)
  })
})
