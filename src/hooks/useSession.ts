'use client'

import { useState, useRef, useCallback } from 'react'
import type { VideoEvent, SessionMetrics, WellbeingLabel } from '@/types'
import { computeSessionMetrics, computeScore, classify } from '@/lib/classification'

export interface UseSessionReturn {
  events: VideoEvent[]
  addVideoEvent: (event: VideoEvent) => void
  getMetrics: () => SessionMetrics
  getScore: () => number
  getLabel: () => WellbeingLabel
  reset: () => void
}

export function useSession(): UseSessionReturn {
  const [events, setEvents] = useState<VideoEvent[]>([])
  const sessionStartRef = useRef<number>(Date.now())

  const addVideoEvent = useCallback((event: VideoEvent) => {
    setEvents(prev => [...prev, event])
  }, [])

  const getMetrics = useCallback((): SessionMetrics => {
    return computeSessionMetrics(events, sessionStartRef.current, Date.now())
  }, [events])

  const getScore = useCallback((): number => {
    const metrics = computeSessionMetrics(events, sessionStartRef.current, Date.now())
    return computeScore(metrics.avgDwellPercent, metrics.scrollRate)
  }, [events])

  const getLabel = useCallback((): WellbeingLabel => {
    return classify(getScore())
  }, [getScore])

  const reset = useCallback(() => {
    setEvents([])
    sessionStartRef.current = Date.now()
  }, [])

  return { events, addVideoEvent, getMetrics, getScore, getLabel, reset }
}
