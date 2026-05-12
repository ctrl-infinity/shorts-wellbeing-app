import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { ShortsFeed } from '@/components/feed/ShortsFeed'
import type { ShortVideo } from '@/types'

// Mock ShortsPlayer — we test ShortsFeed's wiring, not ShortsPlayer's YT API internals
vi.mock('@/components/feed/ShortsPlayer', () => ({
  ShortsPlayer: vi.fn(
    ({ isActive, onLeave, videoId }: { isActive: boolean; onLeave: (s: number) => void; videoId: string }) => (
      <div data-testid={`player-${videoId}`} data-active={String(isActive)}>
        <button onClick={() => onLeave(10)}>leave-{videoId}</button>
      </div>
    ),
  ),
}))

type IOCallback = (entries: Partial<IntersectionObserverEntry>[]) => void

let triggerIntersection: IOCallback

const makeVideo = (videoId: string): ShortVideo => ({
  videoId,
  title: `Title ${videoId}`,
  channelTitle: `Channel ${videoId}`,
  durationSeconds: 60,
})

beforeEach(() => {
  // Must be a regular function (not arrow) so `new` works
  function MockIO(this: unknown, callback: IOCallback) {
    triggerIntersection = callback
    return { observe: vi.fn(), disconnect: vi.fn(), unobserve: vi.fn() }
  }
  vi.stubGlobal('IntersectionObserver', MockIO)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('ShortsFeed', () => {
  it('renders a player for each video', () => {
    render(<ShortsFeed videos={[makeVideo('v1'), makeVideo('v2')]} onVideoEvent={vi.fn()} />)
    expect(screen.getByTestId('player-v1')).toBeInTheDocument()
    expect(screen.getByTestId('player-v2')).toBeInTheDocument()
  })

  it('shows title and channel title for each video', () => {
    render(<ShortsFeed videos={[makeVideo('v1'), makeVideo('v2')]} onVideoEvent={vi.fn()} />)
    expect(screen.getByText('Title v1')).toBeInTheDocument()
    expect(screen.getByText('Channel v1')).toBeInTheDocument()
    expect(screen.getByText('Title v2')).toBeInTheDocument()
    expect(screen.getByText('Channel v2')).toBeInTheDocument()
  })

  it('first video is active by default, others are not', () => {
    render(<ShortsFeed videos={[makeVideo('v1'), makeVideo('v2'), makeVideo('v3')]} onVideoEvent={vi.fn()} />)
    expect(screen.getByTestId('player-v1')).toHaveAttribute('data-active', 'true')
    expect(screen.getByTestId('player-v2')).toHaveAttribute('data-active', 'false')
    expect(screen.getByTestId('player-v3')).toHaveAttribute('data-active', 'false')
  })

  it('calls onVideoEvent with correct shape when ShortsPlayer fires onLeave', () => {
    const onVideoEvent = vi.fn()
    render(<ShortsFeed videos={[makeVideo('v1')]} onVideoEvent={onVideoEvent} />)

    screen.getByText('leave-v1').click()

    expect(onVideoEvent).toHaveBeenCalledWith(
      expect.objectContaining({ videoId: 'v1', durationSeconds: 60, watchedSeconds: 10 }),
    )
  })

  it('calls onRequestMoreVideos when intersecting slide is near the end', () => {
    const onRequestMoreVideos = vi.fn()
    const videos = Array.from({ length: 6 }, (_, i) => makeVideo(`v${i}`))
    render(<ShortsFeed videos={videos} onVideoEvent={vi.fn()} onRequestMoreVideos={onRequestMoreVideos} />)

    const el = document.createElement('div')
    el.dataset.index = '4' // idx=4 >= 6-3=3 → should trigger
    act(() => triggerIntersection([{ isIntersecting: true, target: el as EventTarget }]))

    expect(onRequestMoreVideos).toHaveBeenCalledTimes(1)
  })

  it('does not call onRequestMoreVideos when intersecting slide is far from the end', () => {
    const onRequestMoreVideos = vi.fn()
    const videos = Array.from({ length: 10 }, (_, i) => makeVideo(`v${i}`))
    render(<ShortsFeed videos={videos} onVideoEvent={vi.fn()} onRequestMoreVideos={onRequestMoreVideos} />)

    const el = document.createElement('div')
    el.dataset.index = '1' // idx=1 < 10-3=7 → should NOT trigger
    act(() => triggerIntersection([{ isIntersecting: true, target: el as EventTarget }]))

    expect(onRequestMoreVideos).not.toHaveBeenCalled()
  })
})
