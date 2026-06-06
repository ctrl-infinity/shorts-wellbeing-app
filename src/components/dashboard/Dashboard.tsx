'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import type { BreakInterval } from '@/types'

interface SessionRecord {
  id: string
  timestamp: number
  label: string
  score: number
  metrics: {
    totalVideos: number
    quickSkips: number
    avgDwellPercent: number
    scrollRate: number
    sessionDurationMinutes: number
  }
  breakInterval: BreakInterval
}

export function Dashboard() {
  const [history, setHistory] = useState<SessionRecord[]>([])
  const [breakInterval, setBreakInterval] = useState<BreakInterval>(15)
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null)

  useEffect(() => {
    // Load history
    const storedHistory = localStorage.getItem('shorts_history')
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory))
      } catch (e) {
        console.error('Failed to parse shorts_history:', e)
      }
    }

    // Load break interval setting
    const storedInterval = sessionStorage.getItem('breakInterval')
    if (storedInterval) {
      setBreakInterval(parseInt(storedInterval, 10) as BreakInterval)
    }
  }, [])

  const handleUpdateInterval = (val: BreakInterval) => {
    setBreakInterval(val)
    sessionStorage.setItem('breakInterval', String(val))
    localStorage.setItem('breakInterval', String(val))
  }

  const handleResetHistory = () => {
    if (confirm('Are you sure you want to clear your wellbeing statistics history?')) {
      localStorage.removeItem('shorts_history')
      setHistory([])
    }
  }

  // Derived metrics
  const totalSessions = history.length
  
  const avgScore = totalSessions > 0
    ? Math.round(history.reduce((sum, r) => sum + r.score, 0) / totalSessions)
    : 0

  const totalVideos = history.reduce((sum, r) => sum + r.metrics.totalVideos, 0)
  
  const totalSkips = history.reduce((sum, r) => sum + r.metrics.quickSkips, 0)
  
  const avgDwell = totalSessions > 0
    ? Math.round(history.reduce((sum, r) => sum + r.metrics.avgDwellPercent, 0) / totalSessions)
    : 0

  const avgScrollRate = totalSessions > 0
    ? history.reduce((sum, r) => sum + r.metrics.scrollRate, 0) / totalSessions
    : 0

  // SVG Radial circle calculations
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - avgScore / 100)

  const overallLabel = avgScore === 0 ? 'No Data' : avgScore >= 50 ? 'Mindful' : 'Mindless'
  const overallColor = avgScore === 0 ? 'text-zinc-500' : avgScore >= 50 ? 'text-[#3EA6FF]' : 'text-brand-cta'
  const circleColor = avgScore === 0 ? 'stroke-zinc-800' : avgScore >= 50 ? 'stroke-[#3EA6FF]' : 'stroke-brand-cta'

  const formatDate = (ms: number) => {
    const d = new Date(ms)
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' · ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="flex flex-col h-full bg-brand-bg px-6 pt-4 pb-6 overflow-y-auto select-none scrollbar-none">
      {/* Dashboard Title Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold tracking-tight text-white">Well-being Insights</h1>
        {totalSessions > 0 && (
          <button
            onClick={handleResetHistory}
            className="text-xs text-zinc-500 hover:text-brand-cta transition-colors font-medium cursor-pointer"
          >
            Clear Data
          </button>
        )}
      </div>

      {totalSessions === 0 ? (
        /* Empty State */
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 my-auto select-none">
          <div className="w-20 h-20 rounded-full bg-[#121216] border border-white/5 flex items-center justify-center shadow-lg">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <div>
            <h2 className="text-[17px] font-bold text-white mb-1.5">No viewing insights yet</h2>
            <p className="text-xs text-brand-text-secondary leading-relaxed max-w-[260px]">
              Watch Shorts to start analyzing your scroll behavior and build mindful habits.
            </p>
          </div>
          <Link
            href="/feed"
            className="px-8 py-3.5 rounded-full bg-white text-black font-bold text-[14px] hover:bg-neutral-200 active:scale-98 transition-all shadow-md inline-block"
          >
            Watch Shorts
          </Link>
        </div>
      ) : (
        /* Active State */
        <div className="space-y-6 flex-1">
          {/* Radial Circular Quotient Chart */}
          <div className="bg-[#121216] border border-white/5 rounded-3xl p-5 flex items-center justify-between shadow-md">
            <div className="space-y-1">
              <span className="text-[10px] text-brand-text-secondary uppercase tracking-wider font-bold">Mindfulness Quotient</span>
              <p className={`text-2xl font-black ${overallColor}`}>{overallLabel}</p>
              <p className="text-xs text-brand-text-secondary">Across {totalSessions} completed sessions</p>
            </div>
            
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r={radius} fill="transparent" stroke="#222" strokeWidth="8" />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="transparent"
                  className={`${circleColor} transition-all duration-1000`}
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-black text-white">{avgScore}%</span>
                <span className="text-[8px] text-brand-text-secondary font-bold uppercase tracking-wider">SCORE</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#121216] border border-white/5 rounded-2xl p-4">
              <span className="block text-[9px] text-brand-text-secondary uppercase tracking-wider font-bold mb-1">Total Videos</span>
              <span className="text-lg font-extrabold text-white">{totalVideos}</span>
            </div>
            <div className="bg-[#121216] border border-white/5 rounded-2xl p-4">
              <span className="block text-[9px] text-brand-text-secondary uppercase tracking-wider font-bold mb-1">Quick Skips</span>
              <span className="text-lg font-extrabold text-white">
                {totalSkips} <span className="text-xs text-brand-text-secondary font-medium">/ {totalVideos}</span>
              </span>
            </div>
            <div className="bg-[#121216] border border-white/5 rounded-2xl p-4">
              <span className="block text-[9px] text-brand-text-secondary uppercase tracking-wider font-bold mb-1">Avg Dwell</span>
              <span className="text-lg font-extrabold text-white">{avgDwell}%</span>
            </div>
            <div className="bg-[#121216] border border-white/5 rounded-2xl p-4">
              <span className="block text-[9px] text-brand-text-secondary uppercase tracking-wider font-bold mb-1">Avg Scroll Rate</span>
              <span className="text-lg font-extrabold text-white">{avgScrollRate.toFixed(1)}/m</span>
            </div>
          </div>

          {/* Configuration Module */}
          <div className="bg-[#121216] border border-white/5 rounded-2xl p-4">
            <span className="block text-[10px] text-brand-text-secondary uppercase tracking-wider font-bold mb-3">Break reminder interval</span>
            <div className="grid grid-cols-4 gap-2">
              {([15, 30, 45, 60] as BreakInterval[]).map(val => (
                <button
                  key={val}
                  onClick={() => handleUpdateInterval(val)}
                  className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    breakInterval === val
                      ? 'bg-white text-black shadow-sm'
                      : 'bg-white/5 text-[#aaaaaa] hover:bg-white/10'
                  }`}
                >
                  {val}m
                </button>
              ))}
            </div>
          </div>

          {/* Session History Feed */}
          <div className="space-y-2.5">
            <span className="block text-[10px] text-brand-text-secondary uppercase tracking-wider font-bold">Session History</span>
            
            <div className="space-y-2.5">
              {history.map(record => {
                const isExpanded = expandedSessionId === record.id
                const badgeColor = record.label === 'Mindful' ? 'bg-[#3EA6FF]/10 text-[#3EA6FF]' : 'bg-brand-cta/10 text-brand-cta'

                return (
                  <div
                    key={record.id}
                    className="bg-[#121216] border border-white/5 rounded-2xl overflow-hidden transition-all duration-300"
                  >
                    <div
                      onClick={() => setExpandedSessionId(isExpanded ? null : record.id)}
                      className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/[0.02]"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${badgeColor}`}>
                            {record.label}
                          </span>
                          <span className="text-xs font-bold text-white">{record.score}/100</span>
                        </div>
                        <span className="block text-[10px] text-zinc-500 font-medium">
                          {formatDate(record.timestamp)}
                        </span>
                      </div>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className={`text-zinc-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </div>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 border-t border-white/5 bg-black/20 grid grid-cols-2 gap-3 text-xs animate-fadeIn">
                        <div className="space-y-0.5">
                          <span className="block text-[8px] text-brand-text-secondary uppercase font-bold">Videos Scrolled</span>
                          <span className="font-semibold text-white">{record.metrics.totalVideos}</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="block text-[8px] text-brand-text-secondary uppercase font-bold">Quick Skips</span>
                          <span className="font-semibold text-white">{record.metrics.quickSkips}</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="block text-[8px] text-brand-text-secondary uppercase font-bold">Avg Dwell time</span>
                          <span className="font-semibold text-white">{Math.round(record.metrics.avgDwellPercent)}%</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="block text-[8px] text-brand-text-secondary uppercase font-bold">Session Duration</span>
                          <span className="font-semibold text-white">{record.metrics.sessionDurationMinutes.toFixed(1)} min</span>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Quick Action bar */}
          <div className="pt-2">
            <Link
              href="/feed"
              className="w-full py-4 rounded-full bg-white text-black font-bold text-[15px] hover:bg-neutral-200 active:scale-98 transition-all shadow-md block text-center"
            >
              Watch Shorts
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
