'use client'

const benefits = [
  {
    title: 'Set a daily time goal',
    description: 'Decide how long you want to spend on Shorts each day.',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3EA6FF" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>,
  },
  {
    title: 'Smart reminders',
    description: "Get a nudge when it's time for a break — without losing your flow.",
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3EA6FF" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  },
  {
    title: 'See your progress',
    description: "Understand whether you're watching mindfully or mindlessly.",
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3EA6FF" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  },
]

interface FeatureIntroProps {
  onGetStarted: () => void
  onNotNow: () => void
}

export function FeatureIntro({ onGetStarted, onNotNow }: FeatureIntroProps) {
  return (
    <div className="flex flex-col min-h-screen bg-brand-bg px-6 pt-14 pb-10">
      <div className="flex items-center gap-2 mb-12">
        <svg width="28" height="20" viewBox="0 0 28 20" fill="none"><rect width="28" height="20" rx="4" fill="#FF0000"/><path d="M11 6L19 10L11 14V6Z" fill="white"/></svg>
        <span className="text-white text-xl font-semibold">YouTube</span>
      </div>
      <h1 className="text-white text-3xl font-bold mb-3 leading-tight">Balance your Shorts time</h1>
      <p className="text-brand-text-secondary text-base mb-10">A few features to help you stay in control.</p>
      <div className="flex flex-col gap-7 flex-1">
        {benefits.map(b => (
          <div key={b.title} className="flex items-start gap-4">
            <div className="mt-0.5 shrink-0">{b.icon}</div>
            <div>
              <p className="text-white font-semibold text-base mb-0.5">{b.title}</p>
              <p className="text-brand-text-secondary text-sm leading-relaxed">{b.description}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3 mt-10">
        <button onClick={onGetStarted}
          className="w-full py-3.5 rounded-full bg-brand-cta text-white font-semibold text-base hover:bg-red-700 transition-colors">
          Get started
        </button>
        <button onClick={onNotNow}
          className="w-full py-3 text-brand-text-secondary text-base font-medium hover:text-white transition-colors">
          Not now
        </button>
      </div>
    </div>
  )
}
