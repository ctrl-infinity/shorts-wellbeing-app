'use client'

import type { SessionMetrics, WellbeingLabel } from '@/types'

const LABEL_STYLE: Record<WellbeingLabel, { color: string; description: string }> = {
  Mindful: { color: '#3EA6FF', description: "You're watching with intention — good pacing and engagement." },
  Mindless: { color: '#FF0000', description: "You scrolled quickly through a lot of videos this session." },
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-brand-surface rounded-2xl px-5 py-4 flex flex-col gap-1">
      <p className="text-brand-text-secondary text-xs font-medium uppercase tracking-wider">{label}</p>
      <p className="text-white text-2xl font-bold">{value}</p>
    </div>
  )
}

export function BreakScreen({ label, score, metrics, onContinue }: {
  label: WellbeingLabel
  score: number
  metrics: SessionMetrics
  onContinue: () => void
}) {
  const { color, description } = LABEL_STYLE[label]
  return (
    <div
      className="absolute inset-0 z-[100] flex flex-col bg-brand-bg px-6 pt-12 pb-8 overflow-y-auto select-none"
      role="dialog"
      aria-label="Break time — session summary"
    >
      <p className="text-brand-text-secondary text-xs uppercase tracking-widest mb-6 font-semibold">Break time</p>
      <span className="text-5xl font-black tracking-tight leading-none mb-2" style={{ color }}>{label}</span>
      <p className="text-brand-text-secondary text-sm mb-1">
        Mindfulness score: <span className="text-white font-bold">{score}/100</span>
      </p>
      <p className="text-brand-text-secondary text-xs mb-8 leading-relaxed">{description}</p>
      <div className="grid grid-cols-2 gap-3 mb-6">
        <MetricCard label="Scroll rate" value={`${metrics.scrollRate.toFixed(1)}/min`} />
        <MetricCard label="Avg dwell" value={`${Math.round(metrics.avgDwellPercent)}%`} />
        <MetricCard label="Quick skips" value={`${metrics.quickSkips}/${metrics.totalVideos}`} />
        <MetricCard label="Session" value={`${Math.round(metrics.sessionDurationMinutes)}m`} />
      </div>
      <p className="text-brand-text-secondary text-[11px] text-center mb-8 leading-relaxed">
        Quick skips = videos watched under 5 seconds · Dwell = % of video watched before scrolling
      </p>
      <button
        onClick={onContinue}
        className="w-full py-4 rounded-full bg-white text-black font-bold text-[15px] hover:bg-neutral-200 active:scale-98 transition-all shadow-md mt-auto cursor-pointer"
      >
        Continue watching
      </button>
    </div>
  )
}
