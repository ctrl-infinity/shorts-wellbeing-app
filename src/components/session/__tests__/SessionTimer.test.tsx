import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SessionTimer } from '@/components/session/SessionTimer'

describe('SessionTimer', () => {
  it('displays remaining time formatted as MM:SS', () => {
    render(<SessionTimer breakIntervalMinutes={15} remainingSeconds={754} />)
    expect(screen.getByText('12:34')).toBeInTheDocument()
  })

  it('shows full interval at session start', () => {
    render(<SessionTimer breakIntervalMinutes={15} remainingSeconds={900} />)
    expect(screen.getByText('15:00')).toBeInTheDocument()
  })

  it('shows 00:00 when time runs out', () => {
    render(<SessionTimer breakIntervalMinutes={15} remainingSeconds={0} />)
    expect(screen.getByText('00:00')).toBeInTheDocument()
  })

  it('clamps display to 00:00 for negative remainingSeconds', () => {
    render(<SessionTimer breakIntervalMinutes={15} remainingSeconds={-5} />)
    expect(screen.getByText('00:00')).toBeInTheDocument()
  })

  it('includes formatted time in the title attribute for accessibility', () => {
    render(<SessionTimer breakIntervalMinutes={30} remainingSeconds={125} />)
    expect(screen.getByTitle('02:05 until break')).toBeInTheDocument()
  })

  it('single-digit seconds are zero-padded', () => {
    render(<SessionTimer breakIntervalMinutes={15} remainingSeconds={65} />)
    expect(screen.getByText('01:05')).toBeInTheDocument()
  })
})
