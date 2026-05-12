import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import OnboardingPage from '@/app/onboarding/page'

const push = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}))

describe('Onboarding page', () => {
  beforeEach(() => {
    push.mockReset()
    window.sessionStorage.clear()
  })

  it('moves from intro to picker to all set and starts feed with selected interval', async () => {
    const user = userEvent.setup()

    render(<OnboardingPage />)

    await user.click(screen.getByRole('button', { name: /get started/i }))
    await user.click(screen.getByRole('button', { name: /every 30 minutes/i }))
    await user.click(screen.getByRole('button', { name: /done/i }))
    await user.click(screen.getByRole('button', { name: /start watching/i }))

    expect(window.sessionStorage.getItem('breakInterval')).toBe('30')
    expect(push).toHaveBeenCalledWith('/feed')
  })

  it('goes to feed with default interval when Not now is clicked', async () => {
    const user = userEvent.setup()

    render(<OnboardingPage />)

    await user.click(screen.getByRole('button', { name: /not now/i }))

    expect(window.sessionStorage.getItem('breakInterval')).toBe('15')
    expect(push).toHaveBeenCalledWith('/feed')
  })
})
