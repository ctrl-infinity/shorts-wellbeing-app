'use client'

export function YouTubeTopBar() {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3"
      style={{ background: 'linear-gradient(to bottom, rgba(15,15,15,0.95) 0%, transparent 100%)' }}
    >
      <div className="flex items-center gap-2">
        <svg width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <rect width="28" height="20" rx="4" fill="#FF0000" />
          <path d="M11 6L19 10L11 14V6Z" fill="white" />
        </svg>
        <span className="text-white font-semibold text-lg tracking-tight">YouTube</span>
      </div>
      <div className="flex items-center gap-4">
        <button aria-label="Search" className="text-white/80 hover:text-white transition-colors">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
        </button>
        <button aria-label="Account" className="text-white/80 hover:text-white transition-colors">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
          </svg>
        </button>
      </div>
    </header>
  )
}
