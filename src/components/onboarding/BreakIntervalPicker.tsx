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
    <div className="flex h-full flex-col bg-brand-bg px-6 pt-6 pb-8 justify-between select-none">
      <div>
        <h1 className="mb-2 text-[26px] font-extrabold text-white tracking-tight leading-tight">
          Get reminded for breaks
        </h1>
        <p className="mb-8 text-sm text-brand-text-secondary leading-relaxed">
          Set gentle nudges so you can pause and reset while watching.
        </p>

        {/* Reminders Toggle Switch */}
        <div className="mb-6 flex items-center justify-between rounded-2xl bg-[#121216] border border-white/5 px-5 py-4">
          <span className="text-white font-medium text-[15px]">Remind me to take a break</span>
          <button
            type="button"
            role="switch"
            aria-checked={remindersOn}
            aria-label="Remind me to take a break"
            onClick={() => setRemindersOn(current => !current)}
            className={`h-7 w-12 rounded-full p-1 transition-colors cursor-pointer ${remindersOn ? 'bg-brand-toggle' : 'bg-zinc-700'}`}
          >
            <span
              className={`block h-5 w-5 rounded-full bg-white transition-transform ${remindersOn ? 'translate-x-5' : 'translate-x-0'}`}
            />
          </button>
        </div>

        {/* Options List */}
        {remindersOn && (
          <div className="flex flex-col gap-3">
            {INTERVALS.map(interval => {
              const isSelected = selected === interval.value
              return (
                <button
                  key={interval.value}
                  type="button"
                  onClick={() => setSelected(interval.value)}
                  aria-pressed={isSelected}
                  className={`w-full rounded-2xl border px-5 py-4 text-left transition-all cursor-pointer text-sm font-medium ${
                    isSelected
                      ? 'border-white bg-white/10 text-white shadow-md'
                      : 'border-zinc-800 bg-[#121216]/40 text-[#aaaaaa] hover:bg-[#121216] hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{interval.label}</span>
                    {isSelected && (
                      <span className="w-2.5 h-2.5 rounded-full bg-brand-toggle shadow-sm shadow-blue-500/50" />
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => onDone(selected)}
        className="w-full py-4 rounded-full bg-white text-black font-bold text-[15px] hover:bg-neutral-200 active:scale-98 transition-all shadow-md mt-6 cursor-pointer"
      >
        Done
      </button>
    </div>
  )
}
