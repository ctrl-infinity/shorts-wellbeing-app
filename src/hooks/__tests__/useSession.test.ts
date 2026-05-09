import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSession } from '@/hooks/useSession'

describe('useSession', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('starts with zero events', () => {
    const { result } = renderHook(() => useSession())
    expect(result.current.events).toHaveLength(0)
  })

  it('addVideoEvent appends to events', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.addVideoEvent({ videoId: 'abc', durationSeconds: 60, watchedSeconds: 30, startedAt: Date.now() })
    })
    expect(result.current.events).toHaveLength(1)
    expect(result.current.events[0].videoId).toBe('abc')
  })

  it('reset clears all events', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.addVideoEvent({ videoId: 'v1', durationSeconds: 60, watchedSeconds: 30, startedAt: Date.now() })
      result.current.reset()
    })
    expect(result.current.events).toHaveLength(0)
  })

  it('getScore returns integer 0-100', () => {
    const { result } = renderHook(() => useSession())
    const score = result.current.getScore()
    expect(score).toBeGreaterThanOrEqual(0)
    expect(score).toBeLessThanOrEqual(100)
    expect(Number.isInteger(score)).toBe(true)
  })

  it('getLabel returns Mindful for empty session (no scroll penalty)', () => {
    const { result } = renderHook(() => useSession())
    // 0 videos, 0 scroll rate → score = 0.5*(0)+0.5*(1-0) = 50 → Mindful
    expect(result.current.getLabel()).toBe('Mindful')
  })

  it('getLabel returns Mindless for rapid scrolling with low dwell', () => {
    const { result } = renderHook(() => useSession())
    vi.setSystemTime(Date.now())
    act(() => {
      // 8 videos in ~30 seconds with 2s dwell each → very mindless
      for (let i = 0; i < 8; i++) {
        result.current.addVideoEvent({ videoId: `v${i}`, durationSeconds: 60, watchedSeconds: 2, startedAt: Date.now() })
      }
      vi.advanceTimersByTime(30_000) // 0.5 minutes
    })
    expect(result.current.getLabel()).toBe('Mindless')
  })
})
