'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Dashboard } from '@/components/dashboard/Dashboard'
import { YouTubeBottomBar } from '@/components/ui/YouTubeBottomBar'

export default function RootPage() {
  const router = useRouter()
  const [isOnboarded, setIsOnboarded] = useState<boolean | null>(null)

  useEffect(() => {
    // Check if the user has completed onboarding by setting a break interval
    const interval = sessionStorage.getItem('breakInterval') || localStorage.getItem('breakInterval')
    if (interval) {
      setIsOnboarded(true)
    } else {
      setIsOnboarded(false)
      router.replace('/onboarding')
    }
  }, [router])

  if (isOnboarded === null) {
    return (
      <div className="flex items-center justify-center h-full bg-brand-bg select-none">
        <div className="w-10 h-10 border-2 border-brand-toggle border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (isOnboarded === false) {
    return null // Redirecting to onboarding
  }

  return (
    <div className="relative w-full h-full bg-brand-bg flex flex-col justify-between overflow-hidden select-none">
      <div className="flex-1 w-full pb-14 relative overflow-hidden">
        <Dashboard />
      </div>
      <YouTubeBottomBar activePath="/" />
    </div>
  )
}
