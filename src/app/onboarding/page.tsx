'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FeatureIntro } from '@/components/onboarding/FeatureIntro'
import { BreakIntervalPicker } from '@/components/onboarding/BreakIntervalPicker'
import { AllSet } from '@/components/onboarding/AllSet'
import type { BreakInterval } from '@/types'

const DEFAULT_INTERVAL: BreakInterval = 15

type OnboardingStep = 'intro' | 'picker' | 'allset'

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState<OnboardingStep>('intro')
  const [breakInterval, setBreakInterval] = useState<BreakInterval>(DEFAULT_INTERVAL)

  const goToFeed = (interval: BreakInterval) => {
    sessionStorage.setItem('breakInterval', String(interval))
    router.push('/feed')
  }

  if (step === 'intro') {
    return (
      <FeatureIntro
        onGetStarted={() => setStep('picker')}
        onNotNow={() => goToFeed(DEFAULT_INTERVAL)}
      />
    )
  }

  if (step === 'picker') {
    return (
      <BreakIntervalPicker
        onDone={interval => {
          setBreakInterval(interval)
          setStep('allset')
        }}
      />
    )
  }

  return <AllSet breakInterval={breakInterval} onStartWatching={() => goToFeed(breakInterval)} />
}
