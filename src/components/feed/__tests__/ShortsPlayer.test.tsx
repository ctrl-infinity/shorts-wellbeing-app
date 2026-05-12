import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, waitFor } from '@testing-library/react'
import { ShortsPlayer } from '@/components/feed/ShortsPlayer'
import { loadYouTubeIframeAPI } from '@/lib/youtube-player'

vi.mock('@/lib/youtube-player', () => ({
  loadYouTubeIframeAPI: vi.fn(),
}))

type MockPlayer = {
  playVideo: ReturnType<typeof vi.fn>
  stopVideo: ReturnType<typeof vi.fn>
  destroy: ReturnType<typeof vi.fn>
}

type TestWindow = Window & typeof globalThis & {
  YT?: {
    Player: new (element: Element, options: YT.PlayerOptions) => YT.Player
  }
}

const mockedLoadYouTubeIframeAPI = vi.mocked(loadYouTubeIframeAPI)
const testWindow = window as TestWindow

describe('ShortsPlayer', () => {
  let playerConstructor: ReturnType<typeof vi.fn>
  let playerInstance: MockPlayer
  let nowMs: number

  beforeEach(() => {
    nowMs = 1_000
    vi.spyOn(Date, 'now').mockImplementation(() => nowMs)

    mockedLoadYouTubeIframeAPI.mockResolvedValue(undefined)

    playerInstance = {
      playVideo: vi.fn(),
      stopVideo: vi.fn(),
      destroy: vi.fn(),
    }

    playerConstructor = vi.fn(function mockPlayer(_element: Element, options: YT.PlayerOptions) {
      options.events?.onReady?.({ target: playerInstance as unknown as YT.Player } as YT.PlayerEvent)
      return playerInstance as unknown as YT.Player
    })

    testWindow.YT = {
      Player: playerConstructor as unknown as new (element: Element, options: YT.PlayerOptions) => YT.Player,
    }
  })

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
    delete testWindow.YT
  })

  it('initializes YT player and starts playback when initially active', async () => {
    render(<ShortsPlayer videoId="abc123" durationSeconds={60} isActive onLeave={vi.fn()} />)

    await waitFor(() => {
      expect(mockedLoadYouTubeIframeAPI).toHaveBeenCalledTimes(1)
      expect(playerConstructor).toHaveBeenCalledTimes(1)
      expect(playerInstance.playVideo).toHaveBeenCalledTimes(1)
    })
  })

  it('when toggled inactive, calls onLeave with clamped seconds and calls stopVideo', async () => {
    const onLeave = vi.fn()

    const { rerender } = render(<ShortsPlayer videoId="abc123" durationSeconds={3} isActive onLeave={onLeave} />)

    await waitFor(() => {
      expect(playerInstance.playVideo).toHaveBeenCalledTimes(1)
    })

    nowMs = 11_000

    rerender(<ShortsPlayer videoId="abc123" durationSeconds={3} isActive={false} onLeave={onLeave} />)

    await waitFor(() => {
      expect(onLeave).toHaveBeenCalledWith(3)
      expect(playerInstance.stopVideo).toHaveBeenCalledTimes(1)
    })
  })

  it('destroys player on unmount', async () => {
    const { unmount } = render(<ShortsPlayer videoId="abc123" durationSeconds={60} isActive={false} onLeave={vi.fn()} />)

    await waitFor(() => {
      expect(playerConstructor).toHaveBeenCalledTimes(1)
    })

    unmount()

    expect(playerInstance.destroy).toHaveBeenCalledTimes(1)
  })
})
