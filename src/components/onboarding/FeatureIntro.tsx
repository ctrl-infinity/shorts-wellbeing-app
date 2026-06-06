'use client'

// Figma asset URLs (node 1:1116 — ONB-01 / Feature Intro)
// Icons for benefit rows — exported from Figma design system
const imgContainer = 'https://www.figma.com/api/mcp/asset/d8a183e6-3e3f-46e2-908f-fc29ff78bbad'   // timer icon (Set a daily time goal)
const imgContainer1 = 'https://www.figma.com/api/mcp/asset/19bc3431-4bbd-45ff-a526-2d2a7e3e7a51' // bell icon  (Smart reminders)
const imgContainer2 = 'https://www.figma.com/api/mcp/asset/29bc0ea5-5370-4d0f-b30a-4b5b7255ef2e' // chart icon (See your progress)

// YouTube logo badge
const imgYtBadge = 'https://www.figma.com/api/mcp/asset/92998f2d-2275-4734-b09f-40ed9fc8b253'

// Status bar — wifi icon
const imgWifi = 'https://www.figma.com/api/mcp/asset/9109ad03-83c4-44b7-bf4c-d82a275c1546'

const benefits = [
  {
    title: 'Set a daily time goal',
    description: 'You choose the limit, YouTube keeps track',
    icon: imgContainer,
    iconW: 18,
    iconH: 21,
  },
  {
    title: 'Smart reminders',
    description: "A gentle nudge when you're near your goal",
    icon: imgContainer1,
    iconW: 16,
    iconH: 20,
  },
  {
    title: 'See your progress',
    description: 'Weekly insights built into the You tab',
    icon: imgContainer2,
    iconW: 20,
    iconH: 12,
  },
]

interface FeatureIntroProps {
  onGetStarted: () => void
  onNotNow: () => void
}

// ─── Status Bar ────────────────────────────────────────────────────────────────
function StatusBar() {
  return (
    <div className="flex items-center justify-between px-4 h-11 w-full shrink-0 bg-[#0f0f0f]">
      {/* Time */}
      <span className="text-white text-[13px] font-bold leading-none select-none">9:41</span>

      {/* Status icons */}
      <div className="flex items-center gap-2">
        {/* Signal bars */}
        <div className="flex items-end gap-[2px] h-[14px]">
          <div className="w-[3px] h-[4px]  bg-white rounded-[1px]" />
          <div className="w-[3px] h-[7px]  bg-white rounded-[1px]" />
          <div className="w-[3px] h-[10px] bg-white rounded-[1px]" />
          <div className="w-[3px] h-[14px] bg-white rounded-[1px]" />
        </div>
        {/* Wifi */}
        <img src={imgWifi} alt="" className="w-5 h-5 block" />
        {/* Battery */}
        <div className="flex items-center border border-white rounded-[3px] w-6 h-3 p-[2px]">
          <div className="flex-1 h-full bg-white rounded-[1px]" />
        </div>
      </div>
    </div>
  )
}

// ─── YouTube Top Bar ────────────────────────────────────────────────────────────
function YouTubeTopBar() {
  return (
    <div className="flex items-center justify-between px-4 h-14 w-full shrink-0 bg-[#0f0f0f]">
      {/* Logo group */}
      <div className="flex items-center gap-1.5">
        <img src={imgYtBadge} alt="YouTube" className="w-8 h-6 block shrink-0" />
        <span
          className="text-white text-2xl leading-none tracking-tight select-none"
          style={{ fontFamily: '"Agency FB", "Arial Narrow", sans-serif', fontWeight: 700 }}
        >
          YouTube
        </span>
      </div>

      {/* Action icons */}
      <div className="flex items-center gap-4">
        {/* Cast */}
        <button aria-label="Cast" className="text-white">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 16.1A5 5 0 0 1 5.9 20M2 12.05A9 9 0 0 1 9.95 20M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" />
            <line x1="2" y1="20" x2="2.01" y2="20" />
          </svg>
        </button>
        {/* Notifications */}
        <button aria-label="Notifications" className="text-white">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </button>
        {/* Search */}
        <button aria-label="Search" className="text-white">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        </button>
      </div>
    </div>
  )
}

// ─── YouTube Bottom Bar ─────────────────────────────────────────────────────────
function YouTubeBottomBarDark() {
  return (
    <div className="w-full shrink-0 bg-[#0f0f0f]">
      {/* 1px top divider */}
      <div className="h-px w-full bg-[#3f3f3f]" />

      <div className="flex items-center h-14 w-full bg-[#0f0f0f] py-2">
        {/* Home */}
        <div className="flex flex-1 flex-col items-center justify-center gap-[3px]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span className="text-white text-[10px] leading-none" style={{ fontFamily: 'Rubik, sans-serif', fontWeight: 400 }}>Home</span>
        </div>

        {/* Shorts (active — medium weight) */}
        <div className="flex flex-1 flex-col items-center justify-center gap-[3px]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
            <path d="M17.77 10.32l-1.2-.5L18 9.06c1.84-.96 2.53-3.23 1.56-5.06s-3.24-2.53-5.07-1.56L6 6.94c-1.29.68-2.07 2.01-2 3.44.07 1.29.75 2.44 1.81 3.1l1.2.5L5.62 14.7c-1.84.96-2.53 3.23-1.56 5.06.97 1.83 3.23 2.53 5.07 1.56l8.5-4.5c1.29-.68 2.06-2.01 1.99-3.44-.07-1.29-.75-2.44-1.81-3.1l-.04.04zM10 14.65v-5.3l4.35 2.65-4.35 2.65z" />
          </svg>
          <span className="text-white text-[10px] leading-none" style={{ fontFamily: 'Rubik, sans-serif', fontWeight: 500 }}>Shorts</span>
        </div>

        {/* Create */}
        <div className="flex flex-1 flex-col items-center justify-center">
          <div className="w-10 h-10 rounded-full border border-white/40 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
              <line x1="10" y1="4" x2="10" y2="16" />
              <line x1="4" y1="10" x2="16" y2="10" />
            </svg>
          </div>
        </div>

        {/* Subs */}
        <div className="flex flex-1 flex-col items-center justify-center gap-[3px]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
          <span className="text-white text-[10px] leading-none" style={{ fontFamily: 'Rubik, sans-serif', fontWeight: 400 }}>Subs</span>
        </div>

        {/* You */}
        <div className="flex flex-1 flex-col items-center justify-center gap-[3px]">
          <div className="w-6 h-6 rounded-full bg-neutral-600 border border-white/40 overflow-hidden flex items-center justify-center shrink-0">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <span className="text-white text-[10px] leading-none" style={{ fontFamily: 'Rubik, sans-serif', fontWeight: 400 }}>You</span>
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────────
export function FeatureIntro({ onGetStarted, onNotNow }: FeatureIntroProps) {
  return (
    <div className="flex flex-col h-full w-full bg-[#0f0f0f] select-none overflow-hidden">
      {/* Status bar */}
      <StatusBar />

      {/* YouTube top bar */}
      <YouTubeTopBar />

      {/* Scrollable content area */}
      <div className="flex flex-col flex-1 min-h-0 overflow-y-auto gap-8 px-6 pt-8 pb-6">
        {/* Title row */}
        <div className="flex items-center overflow-hidden">
          <h1
            className="text-white text-2xl shrink-0"
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 700,
              fontSize: '24px',
              lineHeight: '30px',
              letterSpacing: '-0.3px',
              maxWidth: '306px',
            }}
          >
            Balance your Shorts time
          </h1>
        </div>

        {/* Subtitle + benefits */}
        <div className="flex flex-col gap-8">
          {/* Subtitle */}
          <p
            className="text-[#aaa] w-full"
            style={{
              fontFamily: 'Roboto, Arial, sans-serif',
              fontWeight: 400,
              fontSize: '14px',
              lineHeight: '22px',
            }}
          >
            Set a daily Shorts goal, get gentle check-ins, and stay in control of how you scroll — all within YouTube.
          </p>

          {/* Benefits list */}
          <div className="flex flex-col gap-6">
            {benefits.map(b => (
              <div key={b.title} className="flex items-center gap-4 overflow-hidden">
                {/* Icon circle */}
                <div className="flex items-center justify-center w-11 h-11 min-w-[44px] rounded-full bg-[#1f1f1f] shrink-0">
                  <img
                    src={b.icon}
                    alt=""
                    className="block"
                    style={{ width: b.iconW, height: b.iconH }}
                  />
                </div>
                {/* Text stack */}
                <div className="flex flex-col gap-[2px] overflow-hidden" style={{ width: '266px' }}>
                  <p
                    className="text-white shrink-0"
                    style={{
                      fontFamily: 'Roboto, Arial, sans-serif',
                      fontWeight: 500,
                      fontSize: '14px',
                      lineHeight: '20px',
                    }}
                  >
                    {b.title}
                  </p>
                  <p
                    className="text-[#aaa] shrink-0"
                    style={{
                      fontFamily: 'Roboto, Arial, sans-serif',
                      fontWeight: 400,
                      fontSize: '12px',
                      lineHeight: '18px',
                    }}
                  >
                    {b.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Button area — pinned above bottom bar */}
      <div className="flex flex-col items-center gap-3 px-4 py-4 bg-[#0f0f0f] shrink-0">
        {/* Primary CTA */}
        <button
          onClick={onGetStarted}
          className="w-full h-[52px] rounded-[100px] bg-white flex items-center justify-center cursor-pointer active:scale-[0.98] transition-transform"
          style={{ maxWidth: '358px' }}
        >
          <span
            className="text-[#0f0f0f] text-center"
            style={{
              fontFamily: 'Roboto, Arial, sans-serif',
              fontWeight: 500,
              fontSize: '16px',
              lineHeight: 'normal',
            }}
          >
            Get started
          </span>
        </button>

        {/* Ghost secondary */}
        <button
          onClick={onNotNow}
          className="w-full h-10 flex items-center justify-center cursor-pointer"
          style={{ maxWidth: '358px' }}
        >
          <span
            className="text-[#aaa] text-center"
            style={{
              fontFamily: 'Roboto, Arial, sans-serif',
              fontWeight: 400,
              fontSize: '14px',
              lineHeight: 'normal',
            }}
          >
            Not now
          </span>
        </button>
      </div>

      {/* YouTube bottom nav — dark themed */}
      <YouTubeBottomBarDark />
    </div>
  )
}
