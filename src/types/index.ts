export interface VideoEvent {
  videoId: string
  durationSeconds: number   // total video length
  watchedSeconds: number    // seconds user watched before scrolling away
  startedAt: number         // epoch ms when video became active
}

export interface SessionMetrics {
  totalVideos: number
  quickSkips: number        // videos where watchedSeconds < 5
  avgDwellPercent: number   // 0–100, average % of each video watched
  scrollRate: number        // videos scrolled per minute
  sessionDurationMinutes: number
}

export type BreakInterval = 15 | 30 | 45 | 60

export type WellbeingLabel = 'Mindful' | 'Mindless'

export interface ShortVideo {
  videoId: string
  title: string
  channelTitle: string
  durationSeconds: number
}
