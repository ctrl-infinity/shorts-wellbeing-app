'use client'

import { useEffect, useState } from 'react'

export function PhoneFrame({ children }: { children: React.ReactNode }) {
  const [time, setTime] = useState('12:30')

  useEffect(() => {
    // Keep status bar clock updated
    const updateClock = () => {
      const now = new Date()
      const hrs = String(now.getHours()).padStart(2, '0')
      const mins = String(now.getMinutes()).padStart(2, '0')
      setTime(`${hrs}:${mins}`)
    }
    updateClock()
    const timer = setInterval(updateClock, 60000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="min-h-screen w-full bg-[#0a0a0c] text-white flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 p-4 md:p-8 relative overflow-hidden font-sans">
      {/* Background Decorative Mesh Glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[600px] h-[300px] md:h-[600px] rounded-full bg-brand-cta/5 blur-[80px] md:blur-[150px] pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full bg-brand-toggle/10 blur-[80px] md:blur-[150px] pointer-events-none z-0" />
      
      {/* Background Dot Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-0" />

      {/* Info Panel / Title Screen next to the phone on Desktop */}
      <div className="hidden md:flex flex-col max-w-sm z-10 select-none">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-cta to-red-500 flex items-center justify-center shadow-lg shadow-red-500/20">
            <svg width="20" height="15" viewBox="0 0 28 20" fill="none">
              <path d="M11 6L19 10L11 14V6Z" fill="white" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">YouTube Balance</h1>
            <p className="text-xs text-brand-text-secondary">Well-being & Pacing Prototype</p>
          </div>
        </div>

        <div className="bg-[#121216] border border-white/5 rounded-3xl p-6 shadow-2xl space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-white mb-1">About the Project</h2>
            <p className="text-xs text-brand-text-secondary leading-relaxed">
              This prototype simulates YouTube Shorts to study and showcase a pacing-based well-being system. It classifies your scrolling behavior using real-time inputs.
            </p>
          </div>

          <hr className="border-white/5" />

          <div className="space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">How to test:</h3>
            <div className="flex items-start gap-2.5 text-xs text-brand-text-secondary">
              <span className="w-4 h-4 rounded-full bg-brand-cta/20 text-brand-cta flex items-center justify-center shrink-0 font-bold text-[10px]">1</span>
              <span>Complete onboarding to configure your reminder break interval.</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-brand-text-secondary">
              <span className="w-4 h-4 rounded-full bg-brand-cta/20 text-brand-cta flex items-center justify-center shrink-0 font-bold text-[10px]">2</span>
              <span>Scroll through Shorts. Note the floating wellbeing pacing badge updating in real time.</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-brand-text-secondary">
              <span className="w-4 h-4 rounded-full bg-brand-cta/20 text-brand-cta flex items-center justify-center shrink-0 font-bold text-[10px]">3</span>
              <span>Fast scrolling triggers **Mindless** warnings. Slow, completed watch cycles trigger **Mindful** states.</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-brand-text-secondary">
              <span className="w-4 h-4 rounded-full bg-brand-cta/20 text-brand-cta flex items-center justify-center shrink-0 font-bold text-[10px]">4</span>
              <span>At the break reminder, continue watching to save the session to the persistent Home Dashboard.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Phone chassis shell container */}
      <div className="relative w-full max-w-[390px] h-[844px] md:h-[844px] md:w-[390px] bg-black shadow-[0_0_80px_rgba(0,0,0,0.8),_inset_0_0_2px_rgba(255,255,255,0.2)] md:border-[10px] md:border-zinc-800 rounded-none md:rounded-[48px] overflow-hidden flex flex-col z-10 transition-all duration-300">
        {/* Chassis highlights - only on desktop */}
        <div className="hidden md:block absolute -inset-[1px] border border-white/5 rounded-[38px] pointer-events-none z-50" />
        
        {/* Punch hole Camera notch */}
        <div className="hidden md:block absolute top-3 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#111] z-50 shadow-inner">
          <div className="absolute top-[3px] left-[3px] w-1.5 h-1.5 rounded-full bg-blue-950/40" />
        </div>

        {/* Android Status Bar */}
        <div className="h-9 bg-black flex items-center justify-between px-6 pt-1 select-none z-50 shrink-0 text-xs font-semibold text-white/90">
          <span>{time}</span>
          <div className="flex items-center gap-1.5">
            {/* Cellular Signal Icon */}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2 22h20V2z"/>
            </svg>
            {/* Wifi Icon */}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21l-12-18h24z" />
            </svg>
            {/* Battery Icon */}
            <div className="flex items-center">
              <svg width="18" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="rotate-90">
                <rect x="2" y="7" width="16" height="10" rx="1.5" />
                <path d="M20 11v2" strokeLinecap="round" />
                <rect x="4" y="9" width="10" height="6" fill="currentColor" className="text-white" />
              </svg>
            </div>
          </div>
        </div>

        {/* Dynamic Client App Area */}
        <div className="flex-1 w-full relative overflow-hidden bg-brand-bg select-none" style={{ transform: 'translate(0, 0)' }}>
          {children}
        </div>

        {/* Navigation Indicator / Pill bar */}
        <div className="h-6 bg-black flex items-center justify-center select-none z-50 shrink-0">
          <div className="w-28 h-1 bg-white/30 rounded-full hover:bg-white/50 transition-colors" />
        </div>
      </div>
    </div>
  )
}
