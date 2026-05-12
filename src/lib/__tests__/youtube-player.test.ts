import { beforeEach, describe, expect, it, vi } from 'vitest'

const YT_IFRAME_API_SRC = 'https://www.youtube.com/iframe_api'

type TestWindow = Window & typeof globalThis & {
  YT?: { Player?: unknown }
  onYouTubeIframeAPIReady?: () => void
}

const testWindow = window as TestWindow

describe('loadYouTubeIframeAPI', () => {
  beforeEach(() => {
    vi.resetModules()
    document.head.innerHTML = ''
    delete testWindow.YT
    delete testWindow.onYouTubeIframeAPIReady
  })

  it('resolves immediately when YT.Player already exists', async () => {
    testWindow.YT = { Player: vi.fn() }

    const { loadYouTubeIframeAPI } = await import('@/lib/youtube-player')

    await expect(loadYouTubeIframeAPI()).resolves.toBeUndefined()
    expect(document.querySelector(`script[src="${YT_IFRAME_API_SRC}"]`)).toBeNull()
  })

  it('injects script and resolves when onYouTubeIframeAPIReady fires', async () => {
    const { loadYouTubeIframeAPI } = await import('@/lib/youtube-player')

    const promise = loadYouTubeIframeAPI()

    const script = document.querySelector(`script[src="${YT_IFRAME_API_SRC}"]`)
    expect(script).toBeInTheDocument()
    expect(typeof testWindow.onYouTubeIframeAPIReady).toBe('function')

    testWindow.onYouTubeIframeAPIReady?.()

    await expect(promise).resolves.toBeUndefined()
  })

  it('rejects on script error and allows retry', async () => {
    const { loadYouTubeIframeAPI } = await import('@/lib/youtube-player')

    const firstAttempt = loadYouTubeIframeAPI()

    const firstScript = document.querySelector(`script[src="${YT_IFRAME_API_SRC}"]`) as HTMLScriptElement | null
    firstScript?.dispatchEvent(new Event('error'))

    await expect(firstAttempt).rejects.toThrow('Failed to load YouTube IFrame API')

    const secondAttempt = loadYouTubeIframeAPI()

    expect(document.querySelectorAll(`script[src="${YT_IFRAME_API_SRC}"]`)).toHaveLength(2)

    testWindow.onYouTubeIframeAPIReady?.()

    await expect(secondAttempt).resolves.toBeUndefined()
  })
})
