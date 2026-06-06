'use client'

import { useState, useMemo } from 'react'
import { computeSessionMetrics, computeScore, classify } from '@/lib/classification'
import type { VideoEvent, BreakInterval } from '@/types'

interface WellbeingOverlayProps {
  events?: VideoEvent[]
  activeVideoIndex: number
  sessionStartMs?: number
  breakIntervalMinutes?: BreakInterval
  remainingSeconds?: number
}

function formatTime(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export function WellbeingOverlay({
  events = [],
  activeVideoIndex,
  sessionStartMs = Date.now(),
  breakIntervalMinutes = 15,
  remainingSeconds = 900,
}: WellbeingOverlayProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  // Calculate real-time metrics
  const { metrics, score, label } = useMemo(() => {
    const currentMetrics = computeSessionMetrics(events, sessionStartMs, Date.now())
    const currentScore = computeScore(currentMetrics.avgDwellPercent, currentMetrics.scrollRate)
    const currentLabel = classify(currentScore)
    return { metrics: currentMetrics, score: currentScore, label: currentLabel }
  }, [events, sessionStartMs])

  const pacingText = events.length === 0 ? 'Watching' : label === 'Mindful' ? 'Mindful Pacing' : 'Fast Scrolling'
  const pacingColor = events.length === 0 ? 'text-[#3EA6FF]' : label === 'Mindful' ? 'text-[#3EA6FF]' : 'text-brand-cta'
  const pacingDotBg = events.length === 0 ? 'bg-[#3EA6FF]' : label === 'Mindful' ? 'bg-[#3EA6FF]' : 'bg-brand-cta'

  return (
    <div
      onClick={() => setIsExpanded(p => !p)}
      className="absolute top-[52px] left-4 right-4 z-40 bg-[#121216]/90 backdrop-blur-md border border-white/5 rounded-2xl p-3 shadow-lg select-none transition-all duration-300 cursor-pointer hover:border-white/10"
    >
      <div className="flex items-center justify-between">
        {/* Reel and session stats */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-white uppercase tracking-wider bg-white/5 rounded-lg px-2 py-1 flex items-center gap-1.5 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Reel {activeVideoIndex + 1}
          </span>
          <span className="text-[10px] text-brand-text-secondary font-medium">
            ({events.length} scrolled)
          </span>
        </div>

        {/* Real-time pacing state */}
        <div className="flex items-center gap-2">
          <span className={`text-[11px] font-bold tracking-wide flex items-center gap-1.5 ${pacingColor}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${pacingDotBg} shadow-sm shadow-current`} />
            {pacingText}
          </span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`text-brand-text-secondary transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>

      {/* Expanded Metrics Drawer */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-white/5 space-y-2.5 animate-fadeIn">
          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-brand-text-secondary font-semibold">
              <span>SESSION LIMIT PROGRESS</span>
              <span className="font-mono text-white">{formatTime(remainingSeconds)} left</span>
            </div>
            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-toggle transition-all duration-1000"
                style={{ width: `${Math.max(0, Math.min(100, (remainingSeconds / (breakIntervalMinutes * 60)) * 100))}%` }}
              />
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="bg-white/5 rounded-xl px-3 py-2">
              <span className="block text-[8px] text-brand-text-secondary uppercase tracking-wider font-bold">Scroll Rate</span>
              <span className="text-white text-xs font-extrabold">{metrics.scrollRate.toFixed(1)}/min</span>
            </div>
            <div className="bg-white/5 rounded-xl px-3 py-2">
              <span className="block text-[8px] text-brand-text-secondary uppercase tracking-wider font-bold">Avg Dwell</span>
              <span className="text-white text-xs font-extrabold">{Math.round(metrics.avgDwellPercent)}%</span>
            </div>
            <div className="bg-white/5 rounded-xl px-3 py-2">
              <span className="block text-[8px] text-brand-text-secondary uppercase tracking-wider font-bold">Quick Skips</span>
              <span className="text-white text-xs font-extrabold">{metrics.quickSkips} / {metrics.totalVideos}</span>
            </div>
            <div className="bg-white/5 rounded-xl px-3 py-2">
              <span className="block text-[8px] text-brand-text-secondary uppercase tracking-wider font-bold">Session Score</span>
              <span className="text-white text-xs font-extrabold">{score}/100</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
