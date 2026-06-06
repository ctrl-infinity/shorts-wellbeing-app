'use client'

import Link from 'next/link'

export function YouTubeBottomBar({ activePath = '/feed' }: { activePath?: string }) {
  const items = [
    {
      label: 'Home',
      href: '/',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      label: 'Shorts',
      href: '/feed',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.77 10.32l-1.2-.5L18 9.06c1.84-.96 2.53-3.23 1.56-5.06s-3.24-2.53-5.07-1.56L6 6.94c-1.29.68-2.07 2.01-2 3.44.07 1.29.75 2.44 1.81 3.1l1.2.5L5.62 14.7c-1.84.96-2.53 3.23-1.56 5.06.97 1.83 3.23 2.53 5.07 1.56l8.5-4.5c1.29-.68 2.06-2.01 1.99-3.44-.07-1.29-.75-2.44-1.81-3.1l-.04.04zM10 14.65v-5.3l4.35 2.65-4.35 2.65z"/>
        </svg>
      ),
    },
    {
      label: 'Create',
      href: '#',
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-white/90 hover:text-white transition-transform active:scale-95">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="16" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
      ),
    },
    {
      label: 'Subs',
      href: '#',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 12V2a10 10 0 0 0-10 10h10Z" />
          <path d="M12 12A10 10 0 0 0 22 12H12Z" />
          <path d="M12 12a10 10 0 1 0 10 10V12H12Z" />
        </svg>
      ),
    },
    {
      label: 'You',
      href: '/',
      icon: (
        <div className="w-5.5 h-5.5 rounded-full border border-white/60 bg-neutral-700 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-white/80">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </div>
      ),
    },
  ]

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-1"
      style={{ background: 'linear-gradient(to top, rgba(15,15,15,0.98) 0%, transparent 100%)' }}
    >
      {items.map(item => {
        const isActive = activePath === item.href && item.label !== 'Create' && item.label !== 'Subs'
        return (
          <Link key={item.label} href={item.href}
            className={`flex flex-col items-center gap-0.5 px-2 py-1.5 transition-colors shrink-0 ${
              isActive ? 'text-white font-bold' : 'text-brand-text-secondary hover:text-white'
            }`}
          >
            {item.icon}
            <span className="text-[9px] tracking-tight">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
