'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useSession } from '@/hooks/useSession'
import { ShortsFeed } from '@/components/feed/ShortsFeed'
import { SessionTimer } from '@/components/session/SessionTimer'
import { BreakScreen } from '@/components/session/BreakScreen'
import { YouTubeTopBar } from '@/components/ui/YouTubeTopBar'
import { YouTubeBottomBar } from '@/components/ui/YouTubeBottomBar'
import type { ShortVideo, BreakInterval, VideoEvent } from '@/types'

const DEFAULT_INTERVAL: BreakInterval = 15
const QUERIES = ['funny shorts', 'satisfying', 'cooking', 'travel', 'music shorts', 'trending shorts']

export default function FeedPage() {
  const { events, sessionStartMs, addVideoEvent, getMetrics, getScore, getLabel, reset } = useSession()
  const [breakInterval, setBreakInterval] = useState<BreakInterval>(DEFAULT_INTERVAL)
  const [videos, setVideos] = useState<ShortVideo[]>([])
  const [nextPageToken, setNextPageToken] = useState<string | null>(null)
  const [isFetching, setIsFetching] = useState(false)
  const queryIdxRef = useRef(0)
  const [remainingSeconds, setRemainingSeconds] = useState(DEFAULT_INTERVAL * 60)
  const [showBreakScreen, setShowBreakScreen] = useState(false)
  const breakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    const stored = sessionStorage.getItem('breakInterval')
    const parsed = stored ? parseInt(stored, 10) as BreakInterval : DEFAULT_INTERVAL
    const valid: BreakInterval[] = [15, 30, 45, 60]
    const interval = valid.includes(parsed) ? parsed : DEFAULT_INTERVAL
    setBreakInterval(interval)
    setRemainingSeconds(interval * 60)
  }, [])

  const fetchVideos = useCallback(async (pageToken?: string) => {
    if (isFetching) return
    setIsFetching(true)
    const q = QUERIES[queryIdxRef.current % QUERIES.length]
    queryIdxRef.current++
    const params = new URLSearchParams({ q })
    if (pageToken) params.set('pageToken', pageToken)
    try {
      const res = await fetch(`/api/shorts?${params}`)
      if (!res.ok) throw new Error(`API ${res.status}`)
      const data: { videos: ShortVideo[]; nextPageToken: string | null } = await res.json()
      setVideos(prev => [...prev, ...data.videos])
      setNextPageToken(data.nextPageToken)
    } catch (err) {
      console.error('Failed to fetch shorts:', err)
    } finally {
      setIsFetching(false)
    }
  }, [isFetching])

  useEffect(() => { fetchVideos() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const startTimer = useCallback((interval: BreakInterval) => {
    if (breakTimerRef.current) clearTimeout(breakTimerRef.current)
    if (countdownRef.current) clearInterval(countdownRef.current)
    const total = interval * 60
    setRemainingSeconds(total)
    countdownRef.current = setInterval(() => setRemainingSeconds(p => Math.max(0, p - 1)), 1000)
    breakTimerRef.current = setTimeout(() => {
      clearInterval(countdownRef.current!)
      setShowBreakScreen(true)
    }, total * 1000)
  }, [])

  useEffect(() => {
    if (breakInterval) startTimer(breakInterval)
    return () => {
      if (breakTimerRef.current) clearTimeout(breakTimerRef.current)
      if (countdownRef.current) clearInterval(countdownRef.current)
    }
  }, [breakInterval, startTimer])

  const handleContinue = useCallback(() => {
    try {
      const currentMetrics = getMetrics()
      const currentScore = getScore()
      const currentLabel = getLabel()
      
      const sessionRecord = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        label: currentLabel,
        score: currentScore,
        metrics: currentMetrics,
        breakInterval,
      }
      
      const existing = localStorage.getItem('shorts_history')
      const history = existing ? JSON.parse(existing) : []
      localStorage.setItem('shorts_history', JSON.stringify([sessionRecord, ...history]))
    } catch (e) {
      console.error('Failed to save session history to localStorage:', e)
    }

    setShowBreakScreen(false)
    reset()
    startTimer(breakInterval)
  }, [breakInterval, getMetrics, getScore, getLabel, reset, startTimer])

  const breakMetrics = showBreakScreen ? getMetrics() : null
  const breakScore = showBreakScreen ? getScore() : 0
  const breakLabel = showBreakScreen ? getLabel() : 'Mindful'

  if (videos.length === 0 && isFetching) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-brand-cta border-t-transparent rounded-full animate-spin"/>
          <p className="text-brand-text-secondary text-sm">Loading Shorts…</p>
        </div>
      </div>
    )
  }

  if (videos.length === 0 && !isFetching) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-brand-bg px-6 gap-4">
        <p className="text-white text-lg font-semibold">Could not load Shorts</p>
        <p className="text-brand-text-secondary text-sm text-center">Ensure YOUTUBE_API_KEY is set in .env.local</p>
        <button onClick={() => fetchVideos()} className="px-6 py-2 rounded-full bg-brand-cta text-white text-sm">Retry</button>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full bg-brand-bg select-none overflow-hidden">
      <YouTubeTopBar />
      <ShortsFeed
        videos={videos}
        onVideoEvent={(e: VideoEvent) => addVideoEvent(e)}
        onRequestMoreVideos={() => fetchVideos(nextPageToken ?? undefined)}
        events={events}
        sessionStartMs={sessionStartMs}
        breakIntervalMinutes={breakInterval}
        remainingSeconds={remainingSeconds}
      />
      <SessionTimer breakIntervalMinutes={breakInterval} remainingSeconds={remainingSeconds} />
      <YouTubeBottomBar activePath="/feed" />
      {showBreakScreen && breakMetrics && (
        <BreakScreen label={breakLabel} score={breakScore} metrics={breakMetrics} onContinue={handleContinue} />
      )}
    </div>
  )
}
