import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FeedPage from '@/app/feed/page'

// Mock child components — each is independently tested
vi.mock('@/components/feed/ShortsFeed', () => ({
  ShortsFeed: ({ videos }: { videos: { videoId: string }[] }) => (
    <div data-testid="shorts-feed">{videos.map(v => <div key={v.videoId}>{v.videoId}</div>)}</div>
  ),
}))
vi.mock('@/components/session/SessionTimer', () => ({
  SessionTimer: ({ remainingSeconds }: { remainingSeconds: number }) => (
    <div data-testid="session-timer">{remainingSeconds}</div>
  ),
}))
vi.mock('@/components/session/BreakScreen', () => ({
  BreakScreen: ({ onContinue, label }: { onContinue: () => void; label: string }) => (
    <div role="dialog" data-testid="break-screen">
      <span>{label}</span>
      <button onClick={onContinue}>Continue watching</button>
    </div>
  ),
}))
vi.mock('@/components/ui/YouTubeTopBar', () => ({ YouTubeTopBar: () => <div /> }))
vi.mock('@/components/ui/YouTubeBottomBar', () => ({ YouTubeBottomBar: () => <div /> }))

const mockVideos = [
  { videoId: 'v1', title: 'T1', channelTitle: 'C1', durationSeconds: 30 },
  { videoId: 'v2', title: 'T2', channelTitle: 'C2', durationSeconds: 45 },
]

function mockFetchSuccess() {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({ videos: mockVideos, nextPageToken: null }),
  }))
}

function mockFetchFailure() {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403 }))
}

beforeEach(() => {
  window.sessionStorage.clear()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('FeedPage', () => {
  it('shows loading spinner while fetching', () => {
    // fetch never resolves → stays in loading state
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<FeedPage />)
    expect(screen.getByText(/loading shorts/i)).toBeInTheDocument()
  })

  it('shows error state when fetch returns no videos', async () => {
    mockFetchFailure()
    render(<FeedPage />)
    await waitFor(() => expect(screen.getByText(/could not load shorts/i)).toBeInTheDocument())
  })

  it('renders ShortsFeed when videos load successfully', async () => {
    mockFetchSuccess()
    render(<FeedPage />)
    await waitFor(() => expect(screen.getByTestId('shorts-feed')).toBeInTheDocument())
    expect(screen.getByText('v1')).toBeInTheDocument()
    expect(screen.getByText('v2')).toBeInTheDocument()
  })

  it('reads breakInterval from sessionStorage on mount', async () => {
    window.sessionStorage.setItem('breakInterval', '30')
    mockFetchSuccess()
    render(<FeedPage />)
    await waitFor(() => expect(screen.getByTestId('session-timer')).toBeInTheDocument())
    // 30 min = 1800 seconds shown in timer
    expect(screen.getByTestId('session-timer')).toHaveTextContent('1800')
  })

  it('defaults to 15-minute interval when sessionStorage has no value', async () => {
    mockFetchSuccess()
    render(<FeedPage />)
    await waitFor(() => expect(screen.getByTestId('session-timer')).toBeInTheDocument())
    expect(screen.getByTestId('session-timer')).toHaveTextContent('900')
  })

  it('shows BreakScreen after the break interval elapses', async () => {
    vi.useFakeTimers()
    window.sessionStorage.setItem('breakInterval', '15')
    mockFetchSuccess()
    render(<FeedPage />)
    await act(async () => { await Promise.resolve() }) // flush fetch

    act(() => vi.advanceTimersByTime(15 * 60 * 1000))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('hides BreakScreen and resets timer when Continue watching is clicked', async () => {
    vi.useFakeTimers()
    window.sessionStorage.setItem('breakInterval', '15')
    mockFetchSuccess()
    render(<FeedPage />)
    await act(async () => { await Promise.resolve() }) // flush fetch

    act(() => vi.advanceTimersByTime(15 * 60 * 1000))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    vi.useRealTimers()
    await userEvent.click(screen.getByRole('button', { name: /continue watching/i }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByTestId('session-timer')).toHaveTextContent('900')
  })
})
