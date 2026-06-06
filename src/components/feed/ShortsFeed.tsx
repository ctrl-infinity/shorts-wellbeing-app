import { useEffect, useRef, useState, useCallback } from 'react'
import { ShortsPlayer } from './ShortsPlayer'
import { WellbeingOverlay } from './WellbeingOverlay'
import type { ShortVideo, VideoEvent, BreakInterval } from '@/types'

interface ShortsFeedProps {
  videos: ShortVideo[]
  onVideoEvent: (event: VideoEvent) => void
  onRequestMoreVideos?: () => void
  events?: VideoEvent[]
  sessionStartMs?: number
  breakIntervalMinutes?: BreakInterval
  remainingSeconds?: number
}

export function ShortsFeed({
  videos,
  onVideoEvent,
  onRequestMoreVideos,
  events = [],
  sessionStartMs = Date.now(),
  breakIntervalMinutes = 15,
  remainingSeconds = 900,
}: ShortsFeedProps) {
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
    <div className="relative w-full h-full overflow-hidden">
      <WellbeingOverlay
        events={events}
        activeVideoIndex={activeIndex}
        sessionStartMs={sessionStartMs}
        breakIntervalMinutes={breakIntervalMinutes}
        remainingSeconds={remainingSeconds}
      />
      <div
      ref={scrollContainerRef}
      className="snap-feed h-full w-full overflow-y-scroll"
      style={{ scrollSnapType: 'y mandatory', scrollBehavior: 'smooth', overscrollBehavior: 'contain' }}
    >
      {videos.map((video, idx) => (
        <div
          key={video.videoId}
          ref={el => registerSlide(idx, el)}
          className="relative w-full h-full shrink-0"
          style={{ scrollSnapAlign: 'start', scrollSnapStop: 'always' }}
        >
          <ShortsPlayer
            videoId={video.videoId}
            durationSeconds={video.durationSeconds}
            isActive={idx === activeIndex}
            onLeave={watchedSeconds => handleLeave(video, watchedSeconds)}
          />
          <div
            className="absolute bottom-16 left-0 right-0 px-4 pb-5 pointer-events-none z-10 select-none"
            style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.85))' }}
          >
            <p className="text-white text-sm font-semibold line-clamp-2 mb-1.5 leading-snug">{video.title}</p>
            <p className="text-neutral-300 text-xs font-medium">{video.channelTitle}</p>
          </div>
        </div>
      ))}
    </div>
    </div>
  )
}
