'use client'

import { Text } from '@/ui-kit'
import clsx from 'clsx'
import { useMemo, useRef } from 'react'
import { useYouTubePlayerCore, type YouTubePlayerEvent } from './youtube/use-youtube-player-core'

export type VideoPlayerEvent = YouTubePlayerEvent

interface VideoPlayerProps {
  title: string
  videoId: string
  autoPlay?: boolean
  muted?: boolean
  className?: string
  onEvent?: (event: VideoPlayerEvent) => void
}

export function VideoPlayer({ title, videoId, autoPlay = false, muted = false, className, onEvent }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  useYouTubePlayerCore({
    containerRef,
    videoId,
    autoPlay,
    muted,
    onEvent,
  })

  const fallback = useMemo(
    () => (
      <div className={clsx('absolute top-0 left-0 h-full w-full overflow-hidden bg-black', className)}>
        <div className="flex h-full w-full flex-col items-center justify-center space-y-3 text-white">
          <svg className="h-16 w-16 opacity-40" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
          <Text className="text-lg font-semibold">Select a step to begin</Text>
        </div>
      </div>
    ),
    [className]
  )

  if (!videoId) {
    return fallback
  }

  return (
    <div className="relative h-0 max-w-full overflow-hidden pb-[56.25%]">
      <div
        ref={containerRef}
        className={clsx('absolute top-0 left-0 h-full w-full overflow-hidden bg-black', className)}
        aria-label={title}
      />
    </div>
  )
}
