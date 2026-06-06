'use client'

import type { BreakInterval } from '@/types'

function formatTime(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export function SessionTimer({ breakIntervalMinutes, remainingSeconds }: {
  breakIntervalMinutes: BreakInterval
  remainingSeconds: number
}) {
  const circumference = 2 * Math.PI * 16
  const progress = Math.max(0, Math.min(1, remainingSeconds / (breakIntervalMinutes * 60)))
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <div className="absolute top-12 right-4 z-40 select-none" title={`${formatTime(remainingSeconds)} until break`}>
      <div className="relative w-12 h-12">
        <svg className="w-12 h-12 -rotate-90" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="16" fill="rgba(26,26,26,0.9)" stroke="#333" strokeWidth="3"/>
          <circle cx="20" cy="20" r="16" fill="transparent" stroke="#FF0000" strokeWidth="3"
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
            strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s linear' }}/>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white text-[9px] font-mono font-bold">{formatTime(remainingSeconds)}</span>
        </div>
      </div>
    </div>
  )
}
