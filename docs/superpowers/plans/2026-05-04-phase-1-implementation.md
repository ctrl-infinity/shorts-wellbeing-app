# Phase 1: YouTube Shorts Well-being Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js web app that embeds real YouTube Shorts, tracks scroll rate + dwell time per session, and classifies each 15-minute break as Mindful or Mindless.

**Architecture:** Next.js 15 App Router with TypeScript and Tailwind CSS. A server-side `/api/shorts` route proxies YouTube Data API v3 (keeps API key secret). The client loads the YouTube IFrame Player API once, creates one `YT.Player` per video card, and instruments every video interaction via a custom `useSession` hook. At the configured break interval, a `setTimeout` in the feed page triggers a full-screen `BreakScreen` showing the classification and session metrics.

**Tech Stack:** Next.js 15, TypeScript 5, Tailwind CSS, YouTube Data API v3, YouTube IFrame Player API (`@types/youtube`), Vitest + @testing-library/react + jsdom

**Context:** The project is an empty git repo (just README + `.agents/` skills). Everything must be scaffolded from scratch. Classification decisions are locked in `docs/grilling-session.md`. Figma file: `Vu2hIqNitutr24HvrUbaFH` (YouTube Balance — dark theme).

---

## File Map

```
shorts-wellbeing-app/
├── .env.example                          # API key template
├── vitest.config.ts                      # Test runner config (jsdom)
├── vitest.setup.ts                       # @testing-library/jest-dom matchers
├── next.config.ts                        # CSP headers for YouTube iframes
├── tailwind.config.ts                    # Brand color tokens
├── src/
│   ├── types/index.ts                    # VideoEvent, SessionMetrics, ShortVideo, BreakInterval
│   ├── lib/
│   │   ├── classification.ts             # computeScore, classify, computeSessionMetrics (pure)
│   │   ├── youtube-player.ts             # loadYouTubeIframeAPI() singleton loader
│   │   └── __tests__/classification.test.ts
│   ├── hooks/
│   │   ├── useSession.ts                 # VideoEvent array, addVideoEvent, getMetrics, reset
│   │   └── __tests__/useSession.test.ts
│   ├── app/
│   │   ├── globals.css                   # Tailwind base + CSS tokens + .snap-feed
│   │   ├── layout.tsx                    # Root layout
│   │   ├── page.tsx                      # redirect('/onboarding')
│   │   ├── onboarding/page.tsx           # Multi-step controller: intro → picker → allset
│   │   ├── feed/page.tsx                 # Session timer + feed + break screen wiring
│   │   └── api/shorts/route.ts           # YouTube Data API v3 proxy
│   └── components/
│       ├── ui/
│       │   ├── YouTubeTopBar.tsx
│       │   └── YouTubeBottomBar.tsx
│       ├── onboarding/
│       │   ├── FeatureIntro.tsx           # ONB-01
│       │   ├── BreakIntervalPicker.tsx    # ONB-04
│       │   └── AllSet.tsx                # ONB-05
│       ├── feed/
│       │   ├── ShortsPlayer.tsx          # One YT.Player per card, isActive → play/stop
│       │   └── ShortsFeed.tsx            # Scroll-snap + IntersectionObserver
│       └── session/
│           ├── SessionTimer.tsx          # Circular countdown (presentational only)
│           └── BreakScreen.tsx           # Full-screen result: label + metrics grid
```

---

## Task 1: Project Scaffold + Vitest

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `vitest.config.ts`, `vitest.setup.ts`
- Modify: (none yet)

- [ ] **Step 1: Run create-next-app**
```bash
cd /workspaces/shorts-wellbeing-app
npx create-next-app@latest . \
  --typescript --tailwind --eslint --app --src-dir \
  --import-alias "@/*" --no-turbopack --yes
```
Expected: `Success! Created shorts-wellbeing-app`

- [ ] **Step 2: Install test dependencies and YouTube types**
```bash
npm install --save-dev \
  vitest @vitejs/plugin-react \
  @testing-library/react @testing-library/user-event @testing-library/jest-dom \
  jsdom @types/youtube
```
Expected: packages added, 0 vulnerabilities

- [ ] **Step 3: Create `vitest.config.ts`**
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globals: true,
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
```

- [ ] **Step 4: Create `vitest.setup.ts`**
```typescript
import '@testing-library/jest-dom'
```

- [ ] **Step 5: Add test scripts to `package.json`**

Add to the `"scripts"` block:
```json
"test": "vitest",
"test:run": "vitest run"
```

- [ ] **Step 6: Update `next.config.ts` with CSP headers for YouTube iframes**
```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async headers() {
    return [{
      source: '/(.*)',
      headers: [{
        key: 'Content-Security-Policy',
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.youtube.com https://s.ytimg.com",
          "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
          "img-src 'self' data: https://i.ytimg.com https://yt3.ggpht.com",
          "connect-src 'self'",
          "style-src 'self' 'unsafe-inline'",
        ].join('; '),
      }],
    }]
  },
}

export default nextConfig
```

- [ ] **Step 7: Verify scaffold**
```bash
npm run test:run
# Expected: No test files found, exiting with code 0
npm run build
# Expected: ✓ Compiled successfully
```

- [ ] **Step 8: Commit**
```bash
git add package.json package-lock.json tsconfig.json next.config.ts tailwind.config.ts vitest.config.ts vitest.setup.ts .eslintrc.json .gitignore
git commit -m "chore: scaffold Next.js 15 App Router with Vitest + jsdom"
```

---

## Task 2: Shared Types + Design Tokens

**Files:**
- Create: `src/types/index.ts`
- Modify: `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`

- [ ] **Step 1: Create `src/types/index.ts`**
```typescript
export interface VideoEvent {
  videoId: string
  durationSeconds: number   // total video length
  watchedSeconds: number    // seconds user watched before scrolling away
  startedAt: number         // epoch ms when video became active
}

export interface SessionMetrics {
  totalVideos: number
  quickSkips: number        // videos where watchedSeconds < 5
  avgDwellPercent: number   // 0–100, average % of each video watched
  scrollRate: number        // videos scrolled per minute
  sessionDurationMinutes: number
}

export type BreakInterval = 15 | 30 | 45 | 60

export type WellbeingLabel = 'Mindful' | 'Mindless'

export interface ShortVideo {
  videoId: string
  title: string
  channelTitle: string
  durationSeconds: number
}
```

- [ ] **Step 2: Replace `tailwind.config.ts` with brand colors**
```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#0F0F0F',
          surface: '#1A1A1A',
          text: '#FFFFFF',
          'text-secondary': '#AAAAAA',
          cta: '#FF0000',
          toggle: '#3EA6FF',
        },
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 3: Replace `src/app/globals.css`**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html, body {
  background-color: #0F0F0F;
  color: #FFFFFF;
  font-family: Roboto, Arial, sans-serif;
  margin: 0;
  padding: 0;
}

.snap-feed {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.snap-feed::-webkit-scrollbar { display: none; }
```

- [ ] **Step 4: Update `src/app/layout.tsx`**
```typescript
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
```

- [ ] **Step 5: Commit**
```bash
git add src/types/index.ts tailwind.config.ts src/app/globals.css src/app/layout.tsx
git commit -m "feat: add shared TypeScript types and Tailwind brand palette"
```

---

## Task 3: Classification Engine (TDD)

**Files:**
- Create: `src/lib/__tests__/classification.test.ts` (first)
- Create: `src/lib/classification.ts` (after tests fail)

- [ ] **Step 1: Write the failing tests**

Create `src/lib/__tests__/classification.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { computeSessionMetrics, computeScore, classify } from '@/lib/classification'
import type { VideoEvent } from '@/types'

const ev = (watchedSeconds: number, durationSeconds: number, videoId = 'v1'): VideoEvent => ({
  videoId, durationSeconds, watchedSeconds, startedAt: 0,
})

const SESSION_START = Date.now() - 600_000 // 10 min ago

describe('computeSessionMetrics', () => {
  it('returns zero metrics for empty events', () => {
    const m = computeSessionMetrics([], Date.now(), Date.now() + 60_000)
    expect(m.totalVideos).toBe(0)
    expect(m.quickSkips).toBe(0)
    expect(m.avgDwellPercent).toBe(0)
    expect(m.scrollRate).toBe(0)
  })

  it('counts totalVideos', () => {
    const m = computeSessionMetrics([ev(30, 60), ev(60, 60), ev(2, 60)], SESSION_START, Date.now())
    expect(m.totalVideos).toBe(3)
  })

  it('counts quickSkips as watchedSeconds < 5', () => {
    const events = [ev(4, 60), ev(5, 60), ev(60, 60)]
    const m = computeSessionMetrics(events, SESSION_START, Date.now())
    expect(m.quickSkips).toBe(1)
  })

  it('calculates avgDwellPercent: (50% + 100%) / 2 = 75%', () => {
    const m = computeSessionMetrics([ev(30, 60), ev(60, 60)], SESSION_START, Date.now())
    expect(m.avgDwellPercent).toBeCloseTo(75, 1)
  })

  it('caps dwell at 100% when watchedSeconds > durationSeconds', () => {
    const m = computeSessionMetrics([ev(70, 60)], SESSION_START, Date.now())
    expect(m.avgDwellPercent).toBe(100)
  })

  it('calculates scrollRate as videos/minute', () => {
    // 2 videos over 10 minutes = 0.2/min
    const m = computeSessionMetrics([ev(30, 60), ev(30, 60)], SESSION_START, Date.now())
    expect(m.scrollRate).toBeCloseTo(0.2, 2)
  })
})

describe('computeScore', () => {
  it('returns 100 for perfect engagement (full dwell, zero scroll rate)', () => {
    expect(computeScore(100, 0)).toBe(100)
  })

  it('returns 0 for worst engagement (zero dwell, max scroll rate)', () => {
    expect(computeScore(0, 10)).toBe(0)
  })

  it('returns 50 for midpoint', () => {
    expect(computeScore(50, 5)).toBe(50)
  })

  it('clamps scrollRate above MAX_SCROLL_RATE=10', () => {
    expect(computeScore(100, 20)).toBe(50) // same as scrollRate=10
  })

  it('returns an integer', () => {
    expect(Number.isInteger(computeScore(66, 3))).toBe(true)
  })
})

describe('classify', () => {
  it('returns Mindful for score >= 50', () => {
    expect(classify(50)).toBe('Mindful')
    expect(classify(100)).toBe('Mindful')
  })

  it('returns Mindless for score < 50', () => {
    expect(classify(49)).toBe('Mindless')
    expect(classify(0)).toBe('Mindless')
  })
})
```

- [ ] **Step 2: Run tests — verify they fail**
```bash
npm run test:run
# Expected: FAIL — "Cannot find module '@/lib/classification'"
```

- [ ] **Step 3: Implement `src/lib/classification.ts`**
```typescript
import type { VideoEvent, SessionMetrics, WellbeingLabel } from '@/types'

export const MAX_SCROLL_RATE = 10

export function computeSessionMetrics(
  events: VideoEvent[],
  startMs: number,
  endMs: number,
): SessionMetrics {
  const sessionDurationMinutes = Math.max((endMs - startMs) / 60_000, 0)

  if (events.length === 0) {
    return { totalVideos: 0, quickSkips: 0, avgDwellPercent: 0, scrollRate: 0, sessionDurationMinutes }
  }

  const totalVideos = events.length
  const quickSkips = events.filter(e => e.watchedSeconds < 5).length
  const avgDwellPercent =
    events.reduce((sum, e) => sum + Math.min((e.watchedSeconds / e.durationSeconds) * 100, 100), 0) / totalVideos
  const scrollRate = sessionDurationMinutes > 0 ? totalVideos / sessionDurationMinutes : 0

  return { totalVideos, quickSkips, avgDwellPercent, scrollRate, sessionDurationMinutes }
}

export function computeScore(avgDwellPercent: number, scrollRate: number): number {
  const dwellComponent = avgDwellPercent / 100
  const scrollComponent = 1 - Math.min(scrollRate / MAX_SCROLL_RATE, 1)
  return Math.round((0.5 * dwellComponent + 0.5 * scrollComponent) * 100)
}

export function classify(score: number): WellbeingLabel {
  return score >= 50 ? 'Mindful' : 'Mindless'
}
```

- [ ] **Step 4: Run tests — verify they pass**
```bash
npm run test:run
# Expected: ✓ src/lib/__tests__/classification.test.ts (12 tests)
```

- [ ] **Step 5: Commit**
```bash
git add src/lib/classification.ts src/lib/__tests__/classification.test.ts
git commit -m "feat: add classification engine with TDD (computeScore, classify, computeSessionMetrics)"
```

---

## Task 4: useSession Hook (TDD)

**Files:**
- Create: `src/hooks/__tests__/useSession.test.ts` (first)
- Create: `src/hooks/useSession.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/hooks/__tests__/useSession.test.ts`:
```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSession } from '@/hooks/useSession'

describe('useSession', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('starts with zero events', () => {
    const { result } = renderHook(() => useSession())
    expect(result.current.events).toHaveLength(0)
  })

  it('addVideoEvent appends to events', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.addVideoEvent({ videoId: 'abc', durationSeconds: 60, watchedSeconds: 30, startedAt: Date.now() })
    })
    expect(result.current.events).toHaveLength(1)
    expect(result.current.events[0].videoId).toBe('abc')
  })

  it('reset clears all events', () => {
    const { result } = renderHook(() => useSession())
    act(() => {
      result.current.addVideoEvent({ videoId: 'v1', durationSeconds: 60, watchedSeconds: 30, startedAt: Date.now() })
      result.current.reset()
    })
    expect(result.current.events).toHaveLength(0)
  })

  it('getScore returns integer 0-100', () => {
    const { result } = renderHook(() => useSession())
    const score = result.current.getScore()
    expect(score).toBeGreaterThanOrEqual(0)
    expect(score).toBeLessThanOrEqual(100)
    expect(Number.isInteger(score)).toBe(true)
  })

  it('getLabel returns Mindful for empty session (no scroll penalty)', () => {
    const { result } = renderHook(() => useSession())
    // 0 videos, 0 scroll rate → score = 0.5*(0)+0.5*(1-0) = 50 → Mindful
    expect(result.current.getLabel()).toBe('Mindful')
  })

  it('getLabel returns Mindless for rapid scrolling with low dwell', () => {
    const { result } = renderHook(() => useSession())
    vi.setSystemTime(Date.now())
    act(() => {
      // 8 videos in ~30 seconds with 2s dwell each → very mindless
      for (let i = 0; i < 8; i++) {
        result.current.addVideoEvent({ videoId: `v${i}`, durationSeconds: 60, watchedSeconds: 2, startedAt: Date.now() })
      }
      vi.advanceTimersByTime(30_000) // 0.5 minutes
    })
    expect(result.current.getLabel()).toBe('Mindless')
  })
})
```

- [ ] **Step 2: Run tests — verify they fail**
```bash
npm run test:run
# Expected: FAIL — "Cannot find module '@/hooks/useSession'"
```

- [ ] **Step 3: Implement `src/hooks/useSession.ts`**
```typescript
'use client'

import { useState, useRef, useCallback } from 'react'
import type { VideoEvent, SessionMetrics, WellbeingLabel } from '@/types'
import { computeSessionMetrics, computeScore, classify } from '@/lib/classification'

export interface UseSessionReturn {
  events: VideoEvent[]
  addVideoEvent: (event: VideoEvent) => void
  getMetrics: () => SessionMetrics
  getScore: () => number
  getLabel: () => WellbeingLabel
  reset: () => void
}

export function useSession(): UseSessionReturn {
  const [events, setEvents] = useState<VideoEvent[]>([])
  const sessionStartRef = useRef<number>(Date.now())

  const addVideoEvent = useCallback((event: VideoEvent) => {
    setEvents(prev => [...prev, event])
  }, [])

  const getMetrics = useCallback((): SessionMetrics => {
    return computeSessionMetrics(events, sessionStartRef.current, Date.now())
  }, [events])

  const getScore = useCallback((): number => {
    const metrics = computeSessionMetrics(events, sessionStartRef.current, Date.now())
    return computeScore(metrics.avgDwellPercent, metrics.scrollRate)
  }, [events])

  const getLabel = useCallback((): WellbeingLabel => {
    return classify(getScore())
  }, [getScore])

  const reset = useCallback(() => {
    setEvents([])
    sessionStartRef.current = Date.now()
  }, [])

  return { events, addVideoEvent, getMetrics, getScore, getLabel, reset }
}
```

- [ ] **Step 4: Run all tests — verify they pass**
```bash
npm run test:run
# Expected: ✓ All tests pass (classification.test.ts + useSession.test.ts)
```

- [ ] **Step 5: Commit**
```bash
git add src/hooks/useSession.ts src/hooks/__tests__/useSession.test.ts
git commit -m "feat: add useSession hook with event tracking and metric delegation"
```

---

## Task 5: YouTube Data API v3 Route + .env.example

**Files:**
- Create: `.env.example`, `src/app/api/shorts/route.ts`

- [ ] **Step 1: Create `.env.example`**
```
# YouTube Data API v3 key — get from Google Cloud Console
# Enable: YouTube Data API v3, scope: youtube.readonly
# DO NOT commit .env.local to git
YOUTUBE_API_KEY=YOUR_YOUTUBE_DATA_API_KEY_HERE
```

- [ ] **Step 2: Create `.env.local` (local only, never committed)**
```bash
cp .env.example .env.local
# Then edit .env.local and paste your real API key
```

- [ ] **Step 3: Implement `src/app/api/shorts/route.ts`**
```typescript
import { NextResponse } from 'next/server'
import type { ShortVideo } from '@/types'

const YT_API_BASE = 'https://www.googleapis.com/youtube/v3'

function parseDurationSeconds(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return 60
  return (parseInt(match[1] ?? '0') * 3600) +
         (parseInt(match[2] ?? '0') * 60) +
         (parseInt(match[3] ?? '0'))
}

export async function GET(request: Request): Promise<NextResponse> {
  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'YOUTUBE_API_KEY not configured' }, { status: 500 })
  }

  const { searchParams } = new URL(request.url)
  const query = searchParams.get('q') ?? '#shorts'
  const pageToken = searchParams.get('pageToken') ?? ''

  // Step 1: search.list for video IDs
  const searchUrl = new URL(`${YT_API_BASE}/search`)
  searchUrl.searchParams.set('part', 'snippet')
  searchUrl.searchParams.set('q', query)
  searchUrl.searchParams.set('type', 'video')
  searchUrl.searchParams.set('videoDuration', 'short')
  searchUrl.searchParams.set('maxResults', '20')
  searchUrl.searchParams.set('safeSearch', 'moderate')
  searchUrl.searchParams.set('key', apiKey)
  if (pageToken) searchUrl.searchParams.set('pageToken', pageToken)

  const searchRes = await fetch(searchUrl.toString(), { cache: 'no-store' })
  if (!searchRes.ok) {
    return NextResponse.json({ error: `Search failed: ${await searchRes.text()}` }, { status: searchRes.status })
  }
  const searchData = await searchRes.json()
  const items: Array<{ id: { videoId: string }; snippet: { title: string; channelTitle: string } }> = searchData.items ?? []

  if (items.length === 0) return NextResponse.json({ videos: [], nextPageToken: null })

  // Step 2: videos.list for content duration (search.list doesn't include it)
  const videoIds = items.map(i => i.id.videoId).join(',')
  const videosUrl = new URL(`${YT_API_BASE}/videos`)
  videosUrl.searchParams.set('part', 'contentDetails')
  videosUrl.searchParams.set('id', videoIds)
  videosUrl.searchParams.set('key', apiKey)

  const videosRes = await fetch(videosUrl.toString(), { cache: 'no-store' })
  if (!videosRes.ok) {
    return NextResponse.json({ error: `Videos fetch failed: ${await videosRes.text()}` }, { status: videosRes.status })
  }
  const videosData = await videosRes.json()

  const durationMap: Record<string, string> = {}
  for (const item of videosData.items ?? []) {
    durationMap[item.id] = item.contentDetails?.duration ?? 'PT60S'
  }

  const videos: ShortVideo[] = items
    .map(item => ({
      videoId: item.id.videoId,
      title: item.snippet.title,
      channelTitle: item.snippet.channelTitle,
      durationSeconds: Math.max(parseDurationSeconds(durationMap[item.id.videoId] ?? 'PT60S'), 1),
    }))
    .filter(v => v.durationSeconds <= 180) // genuine Shorts only

  return NextResponse.json({ videos, nextPageToken: searchData.nextPageToken ?? null })
}
```

- [ ] **Step 4: Verify API route works**
```bash
npm run dev
# In another terminal:
curl "http://localhost:3000/api/shorts?q=funny" | python3 -m json.tool | head -30
# Expected: JSON with videos array. Each item has videoId, title, channelTitle, durationSeconds
```

- [ ] **Step 5: Commit**
```bash
git add .env.example src/app/api/shorts/route.ts
git commit -m "feat: add YouTube Data API v3 server route with duration parsing"
```

---

## Task 6: YouTube Nav UI Components

**Files:**
- Create: `src/components/ui/YouTubeTopBar.tsx`, `src/components/ui/YouTubeBottomBar.tsx`

- [ ] **Step 1: Create `src/components/ui/YouTubeTopBar.tsx`**
```typescript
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
```

- [ ] **Step 2: Create `src/components/ui/YouTubeBottomBar.tsx`**
```typescript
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
```

- [ ] **Step 3: Commit**
```bash
git add src/components/ui/
git commit -m "feat: add YouTubeTopBar and YouTubeBottomBar chrome components"
```

---

## Task 7: Onboarding — FeatureIntro (ONB-01)

**Files:**
- Create: `src/components/onboarding/FeatureIntro.tsx`

- [ ] **Step 1: Implement `src/components/onboarding/FeatureIntro.tsx`**
```typescript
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
```

- [ ] **Step 2: Commit**
```bash
git add src/components/onboarding/FeatureIntro.tsx
git commit -m "feat: add FeatureIntro onboarding component (ONB-01)"
```

---

## Task 8: BreakIntervalPicker + AllSet + Onboarding Page Wiring

**Files:**
- Create: `src/components/onboarding/BreakIntervalPicker.tsx`
- Create: `src/components/onboarding/AllSet.tsx`
- Create: `src/app/onboarding/page.tsx`

- [ ] **Step 1: Create `src/components/onboarding/BreakIntervalPicker.tsx`**
```typescript
'use client'

import { useState } from 'react'
import type { BreakInterval } from '@/types'

const INTERVALS: Array<{ value: BreakInterval; label: string }> = [
  { value: 15, label: 'Every 15 minutes' },
  { value: 30, label: 'Every 30 minutes' },
  { value: 45, label: 'Every 45 minutes' },
  { value: 60, label: 'Every hour' },
]

export function BreakIntervalPicker({ onDone }: { onDone: (interval: BreakInterval) => void }) {
  const [selected, setSelected] = useState<BreakInterval>(15)
  const [remindersOn, setRemindersOn] = useState(true)

  return (
    <div className="flex flex-col min-h-screen bg-brand-bg px-6 pt-14 pb-10">
      <h1 className="text-white text-2xl font-bold mb-2">Get reminded for breaks</h1>
      <p className="text-brand-text-secondary text-sm mb-8">We'll nudge you during a session so you can decide whether to keep watching.</p>

      <div className="flex items-center justify-between bg-brand-surface rounded-xl px-4 py-4 mb-6">
        <span className="text-white font-medium">Remind me to take a break</span>
        <button role="switch" aria-checked={remindersOn}
          onClick={() => setRemindersOn(p => !p)}
          className={`relative w-12 h-6 rounded-full transition-colors ${remindersOn ? 'bg-brand-toggle' : 'bg-gray-600'}`}>
          <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${remindersOn ? 'translate-x-6' : ''}`}/>
        </button>
      </div>

      <div className="flex flex-col gap-1 flex-1">
        {INTERVALS.map(({ value, label }) => (
          <button key={value} onClick={() => setSelected(value)}
            className={`flex items-center justify-between px-4 py-4 rounded-xl text-left transition-colors ${selected === value ? 'bg-brand-surface' : 'hover:bg-brand-surface/50'}`}>
            <span className="text-white text-base">{label}</span>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selected === value ? 'border-brand-cta bg-brand-cta' : 'border-brand-text-secondary'}`}>
              {selected === value && <div className="w-2 h-2 rounded-full bg-white"/>}
            </div>
          </button>
        ))}
      </div>

      <button onClick={() => onDone(selected)}
        className="w-full py-3.5 rounded-full bg-brand-cta text-white font-semibold text-base hover:bg-red-700 transition-colors mt-8">
        Done
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Create `src/components/onboarding/AllSet.tsx`**
```typescript
'use client'

import type { BreakInterval } from '@/types'

export function AllSet({ breakInterval, onStartWatching }: { breakInterval: BreakInterval; onStartWatching: () => void }) {
  const label = breakInterval === 60 ? '1 hour' : `${breakInterval} minutes`
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-brand-bg px-6 pb-10">
      <div className="w-24 h-24 rounded-full bg-brand-surface flex items-center justify-center mb-8">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="24" fill="#FF0000" fillOpacity="0.15"/>
          <path d="M16 24l6 6 10-12" stroke="#FF0000" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <h1 className="text-white text-3xl font-bold mb-3 text-center">You're all set!</h1>
      <p className="text-brand-text-secondary text-base text-center mb-12">
        We'll check in every <span className="text-white font-semibold">{label}</span> to show how you've been watching.
      </p>
      <button onClick={onStartWatching}
        className="w-full max-w-xs py-3.5 rounded-full bg-brand-cta text-white font-semibold text-base hover:bg-red-700 transition-colors">
        Start watching
      </button>
    </div>
  )
}
```

- [ ] **Step 3: Create `src/app/onboarding/page.tsx`**
```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FeatureIntro } from '@/components/onboarding/FeatureIntro'
import { BreakIntervalPicker } from '@/components/onboarding/BreakIntervalPicker'
import { AllSet } from '@/components/onboarding/AllSet'
import type { BreakInterval } from '@/types'

type Step = 'intro' | 'picker' | 'allset'
const DEFAULT_INTERVAL: BreakInterval = 15

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('intro')
  const [breakInterval, setBreakInterval] = useState<BreakInterval>(DEFAULT_INTERVAL)

  const goToFeed = (interval: BreakInterval) => {
    sessionStorage.setItem('breakInterval', String(interval))
    router.push('/feed')
  }

  if (step === 'intro') return <FeatureIntro onGetStarted={() => setStep('picker')} onNotNow={() => goToFeed(DEFAULT_INTERVAL)} />
  if (step === 'picker') return <BreakIntervalPicker onDone={interval => { setBreakInterval(interval); setStep('allset') }} />
  return <AllSet breakInterval={breakInterval} onStartWatching={() => goToFeed(breakInterval)} />
}
```

- [ ] **Step 4: Verify onboarding flow in browser**
```bash
npm run dev
# Visit http://localhost:3000/onboarding
# Click "Get started" → picker screen appears
# Select "Every 30 minutes", click Done → AllSet screen
# Click "Start watching" → /feed (will 404 until Task 13)
```

- [ ] **Step 5: Commit**
```bash
git add src/components/onboarding/ src/app/onboarding/
git commit -m "feat: add onboarding flow (FeatureIntro, BreakIntervalPicker, AllSet)"
```

---

## Task 9: YouTube IFrame Loader + ShortsPlayer

**Files:**
- Create: `src/lib/youtube-player.ts`
- Create: `src/components/feed/ShortsPlayer.tsx`

- [ ] **Step 1: Create `src/lib/youtube-player.ts`**
```typescript
let apiPromise: Promise<void> | null = null

export function loadYouTubeIframeAPI(): Promise<void> {
  if (apiPromise) return apiPromise

  apiPromise = new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.YT?.Player) {
      resolve()
      return
    }
    const win = window as Window & { onYouTubeIframeAPIReady?: () => void }
    const existing = win.onYouTubeIframeAPIReady
    win.onYouTubeIframeAPIReady = () => {
      existing?.()
      resolve()
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => { apiPromise = null; reject(new Error('Failed to load YouTube IFrame API')) }
    document.head.appendChild(script)
  })

  return apiPromise
}
```

- [ ] **Step 2: Create `src/components/feed/ShortsPlayer.tsx`**
```typescript
'use client'

import { useEffect, useRef } from 'react'
import { loadYouTubeIframeAPI } from '@/lib/youtube-player'

interface ShortsPlayerProps {
  videoId: string
  durationSeconds: number
  isActive: boolean
  onLeave: (watchedSeconds: number) => void
}

export function ShortsPlayer({ videoId, durationSeconds, isActive, onLeave }: ShortsPlayerProps) {
  const divRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YT.Player | null>(null)
  const startedAtRef = useRef<number | null>(null)
  // Keep refs in sync to avoid stale closures in effects
  const isActiveRef = useRef(isActive)
  const onLeaveRef = useRef(onLeave)
  const durationRef = useRef(durationSeconds)

  useEffect(() => { isActiveRef.current = isActive })
  useEffect(() => { onLeaveRef.current = onLeave })
  useEffect(() => { durationRef.current = durationSeconds })

  // Initialize YT.Player once per videoId
  useEffect(() => {
    let destroyed = false
    loadYouTubeIframeAPI().then(() => {
      if (destroyed || !divRef.current) return
      const player = new window.YT.Player(divRef.current, {
        videoId,
        playerVars: { autoplay: 0, controls: 0, modestbranding: 1, playsinline: 1, rel: 0, loop: 1, playlist: videoId },
        events: {
          onReady: (e: YT.PlayerEvent) => {
            playerRef.current = e.target
            if (isActiveRef.current) {
              e.target.playVideo()
              startedAtRef.current = Date.now()
            }
          },
        },
      })
    }).catch(console.error)

    return () => {
      destroyed = true
      try { playerRef.current?.destroy() } catch { /* ignore */ }
      playerRef.current = null
    }
  }, [videoId])

  // React to isActive changes
  useEffect(() => {
    const player = playerRef.current
    if (!player) return

    if (isActive) {
      player.playVideo()
      startedAtRef.current = Date.now()
    } else if (startedAtRef.current !== null) {
      const watchedSeconds = Math.min((Date.now() - startedAtRef.current) / 1000, durationRef.current)
      onLeaveRef.current(watchedSeconds)
      startedAtRef.current = null
      player.stopVideo()
    }
  }, [isActive])

  return (
    <div className="relative w-full h-full bg-black">
      <div ref={divRef} className="w-full h-full" />
    </div>
  )
}
```

- [ ] **Step 3: Commit**
```bash
git add src/lib/youtube-player.ts src/components/feed/ShortsPlayer.tsx
git commit -m "feat: add YouTube IFrame API loader and ShortsPlayer component"
```

---

## Task 10: ShortsFeed (Vertical Scroll-Snap + IntersectionObserver)

**Files:**
- Create: `src/components/feed/ShortsFeed.tsx`

- [ ] **Step 1: Create `src/components/feed/ShortsFeed.tsx`**
```typescript
'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { ShortsPlayer } from './ShortsPlayer'
import type { ShortVideo, VideoEvent } from '@/types'

interface ShortsFeedProps {
  videos: ShortVideo[]
  onVideoEvent: (event: VideoEvent) => void
  onRequestMoreVideos?: () => void
}

export function ShortsFeed({ videos, onVideoEvent, onRequestMoreVideos }: ShortsFeedProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<Map<number, HTMLDivElement>>(new Map())
  const observerRef = useRef<IntersectionObserver | null>(null)

  const registerSlide = useCallback((idx: number, el: HTMLDivElement | null) => {
    if (!el) { slideRefs.current.delete(idx); return }
    el.dataset.index = String(idx)
    slideRefs.current.set(idx, el)
    observerRef.current?.observe(el)
  }, [])

  useEffect(() => {
    observerRef.current = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const idx = Number((entry.target as HTMLElement).dataset.index)
          setActiveIndex(idx)
          if (idx >= videos.length - 3) onRequestMoreVideos?.()
        }
      }
    }, { root: scrollContainerRef.current, threshold: 0.7 })

    slideRefs.current.forEach(el => observerRef.current?.observe(el))
    return () => observerRef.current?.disconnect()
  }, [videos.length, onRequestMoreVideos])

  const handleLeave = useCallback((video: ShortVideo, watchedSeconds: number) => {
    onVideoEvent({ videoId: video.videoId, durationSeconds: video.durationSeconds, watchedSeconds, startedAt: Date.now() })
  }, [onVideoEvent])

  return (
    <div ref={scrollContainerRef} className="snap-feed h-screen overflow-y-scroll"
      style={{ scrollSnapType: 'y mandatory', scrollBehavior: 'smooth', overscrollBehavior: 'contain' }}>
      {videos.map((video, idx) => (
        <div key={video.videoId} ref={el => registerSlide(idx, el)}
          className="relative w-full"
          style={{ height: '100svh', scrollSnapAlign: 'start', scrollSnapStop: 'always' }}>
          <ShortsPlayer
            videoId={video.videoId}
            durationSeconds={video.durationSeconds}
            isActive={idx === activeIndex}
            onLeave={watchedSeconds => handleLeave(video, watchedSeconds)}
          />
          <div className="absolute bottom-20 left-0 right-0 px-4 pb-4 pointer-events-none"
            style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.8))' }}>
            <p className="text-white text-sm font-semibold line-clamp-2 mb-1">{video.title}</p>
            <p className="text-brand-text-secondary text-xs">{video.channelTitle}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/components/feed/ShortsFeed.tsx
git commit -m "feat: add ShortsFeed with scroll-snap and IntersectionObserver active tracking"
```

---

## Task 11: SessionTimer Component

**Files:**
- Create: `src/components/session/SessionTimer.tsx`

- [ ] **Step 1: Create `src/components/session/SessionTimer.tsx`**
```typescript
'use client'

import type { BreakInterval } from '@/types'

function formatTime(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export function SessionTimer({ breakIntervalMinutes, remainingSeconds }: {
  breakIntervalMinutes: BreakInterval
  remainingSeconds: number
}) {
  const circumference = 2 * Math.PI * 16
  const progress = Math.max(0, Math.min(1, remainingSeconds / (breakIntervalMinutes * 60)))
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <div className="fixed top-4 right-4 z-50" title={`${formatTime(remainingSeconds)} until break`}>
      <div className="relative w-12 h-12">
        <svg className="w-12 h-12 -rotate-90" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="16" fill="rgba(26,26,26,0.9)" stroke="#333" strokeWidth="3"/>
          <circle cx="20" cy="20" r="16" fill="transparent" stroke="#FF0000" strokeWidth="3"
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
            strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s linear' }}/>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white text-[9px] font-mono font-bold">{formatTime(remainingSeconds)}</span>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/components/session/SessionTimer.tsx
git commit -m "feat: add SessionTimer with circular SVG countdown"
```

---

## Task 12: BreakScreen Component

**Files:**
- Create: `src/components/session/BreakScreen.tsx`

- [ ] **Step 1: Create `src/components/session/BreakScreen.tsx`**
```typescript
'use client'

import type { SessionMetrics, WellbeingLabel } from '@/types'

const LABEL_STYLE: Record<WellbeingLabel, { color: string; description: string }> = {
  Mindful: { color: '#3EA6FF', description: "You're watching with intention — good pacing and engagement." },
  Mindless: { color: '#FF0000', description: "You scrolled quickly through a lot of videos this session." },
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-brand-surface rounded-2xl px-5 py-4 flex flex-col gap-1">
      <p className="text-brand-text-secondary text-xs font-medium uppercase tracking-wider">{label}</p>
      <p className="text-white text-2xl font-bold">{value}</p>
    </div>
  )
}

export function BreakScreen({ label, score, metrics, onContinue }: {
  label: WellbeingLabel
  score: number
  metrics: SessionMetrics
  onContinue: () => void
}) {
  const { color, description } = LABEL_STYLE[label]
  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-brand-bg px-6 pt-16 pb-10 overflow-y-auto"
      role="dialog" aria-label="Break time — session summary">
      <p className="text-brand-text-secondary text-xs uppercase tracking-widest mb-6 font-medium">Break time</p>
      <span className="text-6xl font-black tracking-tight leading-none mb-2" style={{ color }}>{label}</span>
      <p className="text-brand-text-secondary text-base mb-1">
        Mindfulness score: <span className="text-white font-semibold">{score}/100</span>
      </p>
      <p className="text-brand-text-secondary text-sm mb-8 leading-relaxed">{description}</p>
      <div className="grid grid-cols-2 gap-3 mb-6">
        <MetricCard label="Scroll rate" value={`${metrics.scrollRate.toFixed(1)}/min`} />
        <MetricCard label="Avg dwell" value={`${Math.round(metrics.avgDwellPercent)}%`} />
        <MetricCard label="Quick skips" value={`${metrics.quickSkips}/${metrics.totalVideos}`} />
        <MetricCard label="Session" value={`${Math.round(metrics.sessionDurationMinutes)}m`} />
      </div>
      <p className="text-brand-text-secondary text-xs text-center mb-8 leading-relaxed">
        Quick skips = videos watched under 5 seconds · Dwell = % of video watched before scrolling
      </p>
      <button onClick={onContinue}
        className="w-full py-3.5 rounded-full bg-brand-cta text-white font-semibold text-base hover:bg-red-700 transition-colors mt-auto">
        Continue watching
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/components/session/BreakScreen.tsx
git commit -m "feat: add BreakScreen with Mindful/Mindless label and metrics grid"
```

---

## Task 13: Feed Page — Full Wiring

**Files:**
- Create: `src/app/feed/page.tsx`

- [ ] **Step 1: Create `src/app/feed/page.tsx`**
```typescript
'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useSession } from '@/hooks/useSession'
import { ShortsFeed } from '@/components/feed/ShortsFeed'
import { SessionTimer } from '@/components/session/SessionTimer'
import { BreakScreen } from '@/components/session/BreakScreen'
import { YouTubeTopBar } from '@/components/ui/YouTubeTopBar'
import { YouTubeBottomBar } from '@/components/ui/YouTubeBottomBar'
import type { ShortVideo, BreakInterval, VideoEvent } from '@/types'

const DEFAULT_INTERVAL: BreakInterval = 15
const QUERIES = ['funny shorts', 'satisfying', 'cooking', 'travel', 'music shorts', 'trending shorts']

export default function FeedPage() {
  const { addVideoEvent, getMetrics, getScore, getLabel, reset } = useSession()
  const [breakInterval, setBreakInterval] = useState<BreakInterval>(DEFAULT_INTERVAL)
  const [videos, setVideos] = useState<ShortVideo[]>([])
  const [nextPageToken, setNextPageToken] = useState<string | null>(null)
  const [isFetching, setIsFetching] = useState(false)
  const queryIdxRef = useRef(0)
  const [remainingSeconds, setRemainingSeconds] = useState(DEFAULT_INTERVAL * 60)
  const [showBreakScreen, setShowBreakScreen] = useState(false)
  const breakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    const stored = sessionStorage.getItem('breakInterval')
    const parsed = stored ? parseInt(stored, 10) as BreakInterval : DEFAULT_INTERVAL
    const valid: BreakInterval[] = [15, 30, 45, 60]
    const interval = valid.includes(parsed) ? parsed : DEFAULT_INTERVAL
    setBreakInterval(interval)
    setRemainingSeconds(interval * 60)
  }, [])

  const fetchVideos = useCallback(async (pageToken?: string) => {
    if (isFetching) return
    setIsFetching(true)
    const q = QUERIES[queryIdxRef.current % QUERIES.length]
    queryIdxRef.current++
    const params = new URLSearchParams({ q })
    if (pageToken) params.set('pageToken', pageToken)
    try {
      const res = await fetch(`/api/shorts?${params}`)
      if (!res.ok) throw new Error(`API ${res.status}`)
      const data: { videos: ShortVideo[]; nextPageToken: string | null } = await res.json()
      setVideos(prev => [...prev, ...data.videos])
      setNextPageToken(data.nextPageToken)
    } catch (err) {
      console.error('Failed to fetch shorts:', err)
    } finally {
      setIsFetching(false)
    }
  }, [isFetching])

  useEffect(() => { fetchVideos() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const startTimer = useCallback((interval: BreakInterval) => {
    if (breakTimerRef.current) clearTimeout(breakTimerRef.current)
    if (countdownRef.current) clearInterval(countdownRef.current)
    const total = interval * 60
    setRemainingSeconds(total)
    countdownRef.current = setInterval(() => setRemainingSeconds(p => Math.max(0, p - 1)), 1000)
    breakTimerRef.current = setTimeout(() => {
      clearInterval(countdownRef.current!)
      setShowBreakScreen(true)
    }, total * 1000)
  }, [])

  useEffect(() => {
    if (breakInterval) startTimer(breakInterval)
    return () => {
      if (breakTimerRef.current) clearTimeout(breakTimerRef.current)
      if (countdownRef.current) clearInterval(countdownRef.current)
    }
  }, [breakInterval, startTimer])

  const handleContinue = useCallback(() => {
    setShowBreakScreen(false)
    reset()
    startTimer(breakInterval)
  }, [breakInterval, reset, startTimer])

  const breakMetrics = showBreakScreen ? getMetrics() : null
  const breakScore = showBreakScreen ? getScore() : 0
  const breakLabel = showBreakScreen ? getLabel() : 'Mindful'

  if (videos.length === 0 && isFetching) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-brand-cta border-t-transparent rounded-full animate-spin"/>
          <p className="text-brand-text-secondary text-sm">Loading Shorts…</p>
        </div>
      </div>
    )
  }

  if (videos.length === 0 && !isFetching) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-brand-bg px-6 gap-4">
        <p className="text-white text-lg font-semibold">Could not load Shorts</p>
        <p className="text-brand-text-secondary text-sm text-center">Ensure YOUTUBE_API_KEY is set in .env.local</p>
        <button onClick={() => fetchVideos()} className="px-6 py-2 rounded-full bg-brand-cta text-white text-sm">Retry</button>
      </div>
    )
  }

  return (
    <div className="relative bg-brand-bg">
      <YouTubeTopBar />
      <ShortsFeed
        videos={videos}
        onVideoEvent={(e: VideoEvent) => addVideoEvent(e)}
        onRequestMoreVideos={() => fetchVideos(nextPageToken ?? undefined)}
      />
      <SessionTimer breakIntervalMinutes={breakInterval} remainingSeconds={remainingSeconds} />
      <YouTubeBottomBar activePath="/feed" />
      {showBreakScreen && breakMetrics && (
        <BreakScreen label={breakLabel} score={breakScore} metrics={breakMetrics} onContinue={handleContinue} />
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/app/feed/page.tsx
git commit -m "feat: wire feed page with session management, timer, and break screen"
```

---

## Task 14: Root Redirect + .gitignore + End-to-End Smoke Test

**Files:**
- Modify: `src/app/page.tsx`, `.gitignore`

- [ ] **Step 1: Replace `src/app/page.tsx` with redirect**
```typescript
import { redirect } from 'next/navigation'

export default function RootPage() {
  redirect('/onboarding')
}
```

- [ ] **Step 2: Ensure `.gitignore` excludes .env.local**

Verify `.env.local` appears in `.gitignore` (create-next-app adds it). If missing, add:
```
.env.local
.env.*.local
```

- [ ] **Step 3: Run all unit tests**
```bash
npm run test:run
# Expected: All tests pass (classification.test.ts + useSession.test.ts)
```

- [ ] **Step 4: Full smoke test**
```bash
npm run dev
# Open http://localhost:3000
# Expected: redirects to /onboarding

# Flow A — "Not now" path:
# Click "Not now" → /feed with 15-min default timer visible top-right

# Flow B — full onboarding:
# Click "Get started" → BreakIntervalPicker
# Select "Every 30 minutes", click "Done" → AllSet screen
# Click "Start watching" → /feed, timer shows 30:00

# Feed test:
# Videos load in vertical snap scroll
# Scroll through 3+ videos — each should play on becoming active
# Timer counts down in top-right corner

# Break screen test (temporarily shorten timer):
# In feed/page.tsx, change DEFAULT_INTERVAL to 1 (1 minute)
# Wait 1 minute → BreakScreen appears with Mindful/Mindless label + 4 metric cards
# Click "Continue watching" → timer resets, feed resumes
# Revert DEFAULT_INTERVAL back to 15

# API verification:
git status
# .env.local must NOT be in the output (it's gitignored)
```

- [ ] **Step 5: Final commit**
```bash
git add src/app/page.tsx
git commit -m "feat: add root redirect and complete Phase 1 smoke test"
```

---

## Verification Checklist

- [ ] `npm run test:run` — all tests pass (no failures)
- [ ] `npm run build` — no TypeScript errors, builds successfully
- [ ] `/` redirects to `/onboarding`
- [ ] Onboarding flow: Intro → Picker → AllSet → Feed
- [ ] "Not now" sends to Feed with 15-min default
- [ ] Feed loads real YouTube Shorts (requires valid API key in .env.local)
- [ ] Each video plays when it scrolls into view, pauses when leaving
- [ ] Session timer counts down in top-right corner
- [ ] Break screen appears when timer expires with: label, score, scroll rate, avg dwell %, quick skips, session duration
- [ ] "Continue watching" resets session and restarts timer
- [ ] `.env.local` is gitignored (never committed)

---

## Data Flow Reference

```
sessionStorage.breakInterval
        ↓ (read on mount)
feed/page.tsx
  ├── fetchVideos() → /api/shorts → YouTube Data API v3
  ├── startTimer(breakInterval) → setInterval countdown + setTimeout trigger
  ├── useSession: events[], addVideoEvent(), getMetrics(), getScore(), getLabel(), reset()
  ├── ShortsFeed (IntersectionObserver threshold=0.7)
  │     └── ShortsPlayer ×N (YT.Player, isActive prop drives play/stop)
  │           └── onLeave(watchedSeconds) → addVideoEvent(VideoEvent)
  ├── SessionTimer (remainingSeconds prop → circular SVG, purely presentational)
  └── BreakScreen (when showBreakScreen=true)
        ├── label = getLabel() → classify(computeScore(avgDwell, scrollRate))
        ├── metrics = getMetrics() → computeSessionMetrics(events, start, now)
        └── onContinue → reset() + startTimer()
```
