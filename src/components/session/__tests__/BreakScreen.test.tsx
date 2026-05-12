import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BreakScreen } from '@/components/session/BreakScreen'
import type { SessionMetrics } from '@/types'

const metrics: SessionMetrics = {
  totalVideos: 10,
  quickSkips: 3,
  avgDwellPercent: 62.5,
  scrollRate: 1.4,
  sessionDurationMinutes: 15,
}

describe('BreakScreen', () => {
  it('displays the wellbeing label', () => {
    render(<BreakScreen label="Mindful" score={72} metrics={metrics} onContinue={vi.fn()} />)
    expect(screen.getByText('Mindful')).toBeInTheDocument()
  })

  it('displays the score out of 100', () => {
    render(<BreakScreen label="Mindful" score={72} metrics={metrics} onContinue={vi.fn()} />)
    expect(screen.getByText('72/100')).toBeInTheDocument()
  })

  it('displays Mindless label when session is mindless', () => {
    render(<BreakScreen label="Mindless" score={30} metrics={metrics} onContinue={vi.fn()} />)
    expect(screen.getByText('Mindless')).toBeInTheDocument()
  })

  it('shows scroll rate metric', () => {
    render(<BreakScreen label="Mindful" score={72} metrics={metrics} onContinue={vi.fn()} />)
    expect(screen.getByText('1.4/min')).toBeInTheDocument()
  })

  it('shows avg dwell metric rounded to nearest percent', () => {
    render(<BreakScreen label="Mindful" score={72} metrics={metrics} onContinue={vi.fn()} />)
    expect(screen.getByText('63%')).toBeInTheDocument()
  })

  it('shows quick skips as fraction of total videos', () => {
    render(<BreakScreen label="Mindful" score={72} metrics={metrics} onContinue={vi.fn()} />)
    expect(screen.getByText('3/10')).toBeInTheDocument()
  })

  it('shows session duration rounded to nearest minute', () => {
    render(<BreakScreen label="Mindful" score={72} metrics={metrics} onContinue={vi.fn()} />)
    expect(screen.getByText('15m')).toBeInTheDocument()
  })

  it('calls onContinue when Continue watching is clicked', async () => {
    const onContinue = vi.fn()
    render(<BreakScreen label="Mindful" score={72} metrics={metrics} onContinue={onContinue} />)
    await userEvent.click(screen.getByRole('button', { name: /continue watching/i }))
    expect(onContinue).toHaveBeenCalledTimes(1)
  })

  it('has dialog role for accessibility', () => {
    render(<BreakScreen label="Mindful" score={72} metrics={metrics} onContinue={vi.fn()} />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
