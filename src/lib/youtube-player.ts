let apiPromise: Promise<void> | null = null

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void
  }
}

export function loadYouTubeIframeAPI(): Promise<void> {
  if (apiPromise) {
    return apiPromise
  }

  if (window.YT?.Player) {
    return Promise.resolve()
  }

  apiPromise = new Promise<void>((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady

    window.onYouTubeIframeAPIReady = () => {
      previousReady?.()
      resolve()
    }

    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = () => {
      apiPromise = null
      reject(new Error('Failed to load YouTube IFrame API'))
    }

    document.head.appendChild(script)
  })

  return apiPromise
}
