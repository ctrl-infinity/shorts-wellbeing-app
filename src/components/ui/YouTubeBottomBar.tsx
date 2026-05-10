'use client'

import Link from 'next/link'

export function YouTubeBottomBar({ activePath = '/feed' }: { activePath?: string }) {
  const items = [
    {
      label: 'Home', href: '/',
      icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>,
    },
    {
      label: 'Shorts', href: '/feed',
      icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M17.77 10.32l-1.2-.5L18 9.06c1.84-.96 2.53-3.23 1.56-5.06s-3.24-2.53-5.07-1.56L6 6.94c-1.29.68-2.07 2.01-2 3.44.07 1.29.75 2.44 1.81 3.1l1.2.5L5.62 14.7c-1.84.96-2.53 3.23-1.56 5.06.97 1.83 3.23 2.53 5.07 1.56l8.5-4.5c1.29-.68 2.06-2.01 1.99-3.44-.07-1.29-.75-2.44-1.81-3.1l-.04.04zM10 14.65v-5.3l4.35 2.65-4.35 2.65z"/></svg>,
    },
    {
      label: 'Library', href: '#',
      icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H8V4h12v12z"/></svg>,
    },
  ]

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around px-2 py-2"
      style={{ background: 'linear-gradient(to top, rgba(15,15,15,0.98) 0%, transparent 100%)' }}
    >
      {items.map(item => (
        <Link key={item.label} href={item.href}
          className={`flex flex-col items-center gap-1 px-3 py-1 transition-colors ${
            activePath === item.href ? 'text-white' : 'text-brand-text-secondary hover:text-white'
          }`}
        >
          {item.icon}
          <span className="text-[10px] font-medium">{item.label}</span>
        </Link>
      ))}
    </nav>
  )
}
