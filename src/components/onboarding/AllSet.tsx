'use client'

import type { BreakInterval } from '@/types'

interface AllSetProps {
  breakInterval: BreakInterval
  onStartWatching: () => void
}

export function AllSet({ breakInterval, onStartWatching }: AllSetProps) {
  const intervalLabel = breakInterval === 60 ? '1 hour' : `${breakInterval} minutes`

  return (
    <div className="flex h-full flex-col bg-brand-bg px-6 pt-6 pb-8 justify-between select-none">
      <div>
        <h1 className="mb-3 text-[26px] font-extrabold text-white tracking-tight leading-tight">
          You&apos;re all set!
        </h1>
        <p className="text-sm text-brand-text-secondary leading-relaxed">
          We&apos;ll check in every {intervalLabel} while you watch.
        </p>
      </div>

      <button
        type="button"
        onClick={onStartWatching}
        className="w-full py-4 rounded-full bg-white text-black font-bold text-[15px] hover:bg-neutral-200 active:scale-98 transition-all shadow-md cursor-pointer"
      >
        Start watching
      </button>
    </div>
  )
}
