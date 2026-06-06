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
  const divRef = useRef<HTMLDivElement | null>(null)
  const playerRef = useRef<YT.Player | null>(null)
  const startedAtRef = useRef<number | null>(null)

  const isActiveRef = useRef(isActive)
  const onLeaveRef = useRef(onLeave)
  const durationRef = useRef(durationSeconds)

  useEffect(() => {
    isActiveRef.current = isActive
  }, [isActive])

  useEffect(() => {
    onLeaveRef.current = onLeave
  }, [onLeave])

  useEffect(() => {
    durationRef.current = durationSeconds
  }, [durationSeconds])

  useEffect(() => {
    let isDisposed = false
    let createdPlayer: YT.Player | null = null

    const initPlayer = async () => {
      await loadYouTubeIframeAPI()

      if (isDisposed || !divRef.current || !window.YT?.Player) {
        return
      }

      createdPlayer = new window.YT.Player(divRef.current, {
        width: '100%',
        height: '100%',
        videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          loop: 1,
          playlist: videoId,
        },
        events: {
          onReady: (event: YT.PlayerEvent) => {
            playerRef.current = event.target

            if (isActiveRef.current) {
              event.target.playVideo()
              startedAtRef.current = Date.now()
            }
          },
        },
      })
    }

    initPlayer().catch(() => {
      playerRef.current = null
    })

    return () => {
      isDisposed = true
      const player = playerRef.current ?? createdPlayer

      if (player && typeof player.destroy === 'function') {
        player.destroy()
      }

      playerRef.current = null
      startedAtRef.current = null
    }
  }, [videoId])

  useEffect(() => {
    const player = playerRef.current

    if (!player) {
      return
    }

    if (isActive) {
      player.playVideo()
      startedAtRef.current = Date.now()
      return
    }

    if (startedAtRef.current !== null) {
      const elapsedSeconds = (Date.now() - startedAtRef.current) / 1000
      const watchedSeconds = Math.min(elapsedSeconds, durationRef.current)
      onLeaveRef.current(watchedSeconds)
      startedAtRef.current = null
    }

    player.stopVideo()
  }, [isActive])

  return (
    <div className="w-full h-full relative bg-black flex items-center justify-center overflow-hidden">
      <div ref={divRef} className="w-full h-full" />
    </div>
  )
}
