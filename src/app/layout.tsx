import type { Metadata } from 'next'
import './globals.css'
import { PhoneFrame } from '@/components/ui/PhoneFrame'

export const metadata: Metadata = {
  title: 'YouTube Shorts – Well-being',
  description: 'Balance your Shorts time with mindful viewing insights.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full w-full">
      <body className="bg-[#0a0a0c] text-brand-text h-full w-full overflow-hidden select-none">
        <PhoneFrame>{children}</PhoneFrame>
      </body>
    </html>
  )
}
