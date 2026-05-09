import type { VideoEvent, SessionMetrics, WellbeingLabel } from '@/types'

export const MAX_SCROLL_RATE = 10

export function computeSessionMetrics(
  events: VideoEvent[],
  startMs: number,
  endMs: number,
): SessionMetrics {
  const sessionDurationMinutes = Math.max((endMs - startMs) / 60_000, 0)

  if (events.length === 0) {
    return { totalVideos: 0, quickSkips: 0, avgDwellPercent: 0, scrollRate: 0, sessionDurationMinutes }
  }

  const totalVideos = events.length
  const quickSkips = events.filter(e => e.watchedSeconds < 5).length
  const avgDwellPercent =
    events.reduce((sum, e) => sum + Math.min((e.watchedSeconds / e.durationSeconds) * 100, 100), 0) / totalVideos
  const scrollRate = sessionDurationMinutes > 0 ? totalVideos / sessionDurationMinutes : 0

  return { totalVideos, quickSkips, avgDwellPercent, scrollRate, sessionDurationMinutes }
}

export function computeScore(avgDwellPercent: number, scrollRate: number): number {
  const dwellComponent = avgDwellPercent / 100
  const scrollComponent = 1 - Math.min(scrollRate / MAX_SCROLL_RATE, 1)
  return Math.round((0.5 * dwellComponent + 0.5 * scrollComponent) * 100)
}

export function classify(score: number): WellbeingLabel {
  return score >= 50 ? 'Mindful' : 'Mindless'
}
