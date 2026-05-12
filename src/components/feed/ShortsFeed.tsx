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
    <div
      ref={scrollContainerRef}
      className="snap-feed h-screen overflow-y-scroll"
      style={{ scrollSnapType: 'y mandatory', scrollBehavior: 'smooth', overscrollBehavior: 'contain' }}
    >
      {videos.map((video, idx) => (
        <div
          key={video.videoId}
          ref={el => registerSlide(idx, el)}
          className="relative w-full"
          style={{ height: '100svh', scrollSnapAlign: 'start', scrollSnapStop: 'always' }}
        >
          <ShortsPlayer
            videoId={video.videoId}
            durationSeconds={video.durationSeconds}
            isActive={idx === activeIndex}
            onLeave={watchedSeconds => handleLeave(video, watchedSeconds)}
          />
          <div
            className="absolute bottom-20 left-0 right-0 px-4 pb-4 pointer-events-none"
            style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.8))' }}
          >
            <p className="text-white text-sm font-semibold line-clamp-2 mb-1">{video.title}</p>
            <p className="text-brand-text-secondary text-xs">{video.channelTitle}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
