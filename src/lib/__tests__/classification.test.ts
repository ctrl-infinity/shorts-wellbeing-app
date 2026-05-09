import { describe, it, expect } from 'vitest'
import { computeSessionMetrics, computeScore, classify } from '@/lib/classification'
import type { VideoEvent } from '@/types'

const ev = (watchedSeconds: number, durationSeconds: number, videoId = 'v1'): VideoEvent => ({
  videoId,
  durationSeconds,
  watchedSeconds,
  startedAt: 0,
})

const SESSION_START = Date.now() - 600_000 // 10 min ago

describe('computeSessionMetrics', () => {
  it('returns zero metrics for empty events', () => {
    const m = computeSessionMetrics([], Date.now(), Date.now() + 60_000)
    expect(m.totalVideos).toBe(0)
    expect(m.quickSkips).toBe(0)
    expect(m.avgDwellPercent).toBe(0)
    expect(m.scrollRate).toBe(0)
  })

  it('counts totalVideos', () => {
    const m = computeSessionMetrics([ev(30, 60), ev(60, 60), ev(2, 60)], SESSION_START, Date.now())
    expect(m.totalVideos).toBe(3)
  })

  it('counts quickSkips as watchedSeconds < 5', () => {
    const events = [ev(4, 60), ev(5, 60), ev(60, 60)]
    const m = computeSessionMetrics(events, SESSION_START, Date.now())
    expect(m.quickSkips).toBe(1)
  })

  it('calculates avgDwellPercent: (50% + 100%) / 2 = 75%', () => {
    const m = computeSessionMetrics([ev(30, 60), ev(60, 60)], SESSION_START, Date.now())
    expect(m.avgDwellPercent).toBeCloseTo(75, 1)
  })

  it('caps dwell at 100% when watchedSeconds > durationSeconds', () => {
    const m = computeSessionMetrics([ev(70, 60)], SESSION_START, Date.now())
    expect(m.avgDwellPercent).toBe(100)
  })

  it('calculates scrollRate as videos/minute', () => {
    // 2 videos over 10 minutes = 0.2/min
    const m = computeSessionMetrics([ev(30, 60), ev(30, 60)], SESSION_START, Date.now())
    expect(m.scrollRate).toBeCloseTo(0.2, 2)
  })
})

describe('computeScore', () => {
  it('returns 100 for perfect engagement (full dwell, zero scroll rate)', () => {
    expect(computeScore(100, 0)).toBe(100)
  })

  it('returns 0 for worst engagement (zero dwell, max scroll rate)', () => {
    expect(computeScore(0, 10)).toBe(0)
  })

  it('returns 50 for midpoint', () => {
    expect(computeScore(50, 5)).toBe(50)
  })

  it('clamps scrollRate above MAX_SCROLL_RATE=10', () => {
    expect(computeScore(100, 20)).toBe(50) // same as scrollRate=10
  })

  it('returns an integer', () => {
    expect(Number.isInteger(computeScore(66, 3))).toBe(true)
  })
})

describe('classify', () => {
  it('returns Mindful for score >= 50', () => {
    expect(classify(50)).toBe('Mindful')
    expect(classify(100)).toBe('Mindful')
  })

  it('returns Mindless for score < 50', () => {
    expect(classify(49)).toBe('Mindless')
    expect(classify(0)).toBe('Mindless')
  })
})
