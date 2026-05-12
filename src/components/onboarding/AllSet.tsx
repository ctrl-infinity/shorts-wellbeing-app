'use client'

import type { BreakInterval } from '@/types'

interface AllSetProps {
  breakInterval: BreakInterval
  onStartWatching: () => void
}

export function AllSet({ breakInterval, onStartWatching }: AllSetProps) {
  const intervalLabel = breakInterval === 60 ? '1 hour' : `${breakInterval} minutes`

  return (
    <div className="flex min-h-screen flex-col bg-brand-bg px-6 py-10">
      <h1 className="mb-3 text-3xl font-bold text-white">You&apos;re all set!</h1>
      <p className="text-brand-text-secondary">We&apos;ll check in every {intervalLabel} while you watch.</p>

      <button
        type="button"
        onClick={onStartWatching}
        className="mt-auto rounded-full bg-brand-cta py-3.5 font-semibold text-white"
      >
        Start watching
      </button>
    </div>
  )
}
