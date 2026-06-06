'use client'

import { useState, useRef, useCallback } from 'react'
import type { VideoEvent, SessionMetrics, WellbeingLabel } from '@/types'
import { computeSessionMetrics, computeScore, classify } from '@/lib/classification'

export interface UseSessionReturn {
  events: VideoEvent[]
  sessionStartMs: number
  addVideoEvent: (event: VideoEvent) => void
  getMetrics: () => SessionMetrics
  getScore: () => number
  getLabel: () => WellbeingLabel
  reset: () => void
}

export function useSession(): UseSessionReturn {
  const [events, setEvents] = useState<VideoEvent[]>([])
  const [sessionStartMs, setSessionStartMs] = useState<number>(Date.now())

  const addVideoEvent = useCallback((event: VideoEvent) => {
    setEvents(prev => [...prev, event])
  }, [])

  const getMetrics = useCallback((): SessionMetrics => {
    return computeSessionMetrics(events, sessionStartMs, Date.now())
  }, [events, sessionStartMs])

  const getScore = useCallback((): number => {
    const metrics = computeSessionMetrics(events, sessionStartMs, Date.now())
    return computeScore(metrics.avgDwellPercent, metrics.scrollRate)
  }, [events, sessionStartMs])

  const getLabel = useCallback((): WellbeingLabel => {
    return classify(getScore())
  }, [getScore])

  const reset = useCallback(() => {
    setEvents([])
    setSessionStartMs(Date.now())
  }, [])

  return { events, sessionStartMs, addVideoEvent, getMetrics, getScore, getLabel, reset }
}
