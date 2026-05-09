import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'YouTube Shorts – Well-being',
  description: 'Balance your Shorts time with mindful viewing insights.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-brand-bg text-brand-text min-h-screen">{children}</body>
    </html>
  )
}
