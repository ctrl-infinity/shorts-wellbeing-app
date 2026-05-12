'use client'

import { useState } from 'react'
import type { BreakInterval } from '@/types'

const INTERVALS: Array<{ value: BreakInterval; label: string }> = [
  { value: 15, label: 'Every 15 minutes' },
  { value: 30, label: 'Every 30 minutes' },
  { value: 45, label: 'Every 45 minutes' },
  { value: 60, label: 'Every hour' },
]

export function BreakIntervalPicker({ onDone }: { onDone: (interval: BreakInterval) => void }) {
  const [selected, setSelected] = useState<BreakInterval>(15)
  const [remindersOn, setRemindersOn] = useState(true)

  return (
    <div className="flex min-h-screen flex-col bg-brand-bg px-6 py-10">
      <h1 className="mb-2 text-3xl font-bold text-white">Get reminded for breaks</h1>
      <p className="mb-8 text-brand-text-secondary">Set gentle nudges so you can pause and reset while watching.</p>

      <div className="mb-8 flex items-center justify-between rounded-xl bg-brand-surface px-4 py-3">
        <span className="text-white">Remind me to take a break</span>
        <button
          type="button"
          role="switch"
          aria-checked={remindersOn}
          aria-label="Remind me to take a break"
          onClick={() => setRemindersOn(current => !current)}
          className={`h-7 w-12 rounded-full p-1 transition-colors ${remindersOn ? 'bg-brand-cta' : 'bg-zinc-600'}`}
        >
          <span
            className={`block h-5 w-5 rounded-full bg-white transition-transform ${remindersOn ? 'translate-x-5' : 'translate-x-0'}`}
          />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {INTERVALS.map(interval => (
          <button
            key={interval.value}
            type="button"
            onClick={() => setSelected(interval.value)}
            aria-pressed={selected === interval.value}
            className={`w-full rounded-xl border px-4 py-3 text-left ${selected === interval.value ? 'border-brand-cta bg-brand-cta/10 text-white' : 'border-zinc-700 text-brand-text-secondary'}`}
          >
            {interval.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onDone(selected)}
        className="mt-auto rounded-full bg-brand-cta py-3.5 font-semibold text-white"
      >
        Done
      </button>
    </div>
  )
}
