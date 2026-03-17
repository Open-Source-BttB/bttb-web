'use client'

import { YOUTUBE_PLAYER_STATE } from '@/lib/utils/youtube-utils'
import { useCallback, useEffect, useRef } from 'react'
import { type VideoPlayerEvent } from '../VideoPlayer'
import { useYouTubePlayerCore } from '../youtube/use-youtube-player-core'
import { useYoutubePlayer } from './youtube-player-context'

interface InlineYoutubePlayerProps {
  videoId: string
  playerId: string
  onEvent?: (event: VideoPlayerEvent) => void
  className?: string
}

export function InlineYoutubePlayer({ videoId, playerId, onEvent, className }: InlineYoutubePlayerProps) {
  const { activePlayerId, setActivePlayer, registerPlayer } = useYoutubePlayer()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const handleInlineEvent = useCallback(
    (event: VideoPlayerEvent) => {
      if (event === 'play' || event === 'start') {
        setActivePlayer(playerId)
      }
      onEvent?.(event)
    },
    [onEvent, playerId, setActivePlayer]
  )

  const { playerRef, isReady, pauseVideo, clearProgressTimer } = useYouTubePlayerCore({
    containerRef,
    videoId,
    autoPlay: false,
    muted: false,
    onEvent: handleInlineEvent,
  })

  // Register pause function with context
  useEffect(() => {
    if (isReady) {
      const unregister = registerPlayer(playerId, pauseVideo)
      return unregister
    }
  }, [playerId, pauseVideo, registerPlayer, isReady])

  // Pause when another player becomes active
  useEffect(() => {
    if (activePlayerId !== null && activePlayerId !== playerId && isReady) {
      pauseVideo()
      clearProgressTimer()
    }
  }, [activePlayerId, playerId, pauseVideo, isReady, clearProgressTimer])

  // Use Intersection Observer to pause video when it scrolls out of view
  useEffect(() => {
    if (!isReady || !wrapperRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // If the video is not visible (intersection ratio is 0 or less than a threshold)
          // and it's currently playing, pause it
          if (!entry.isIntersecting && playerRef.current) {
            try {
              const state = playerRef.current.getPlayerState()
              if (state === YOUTUBE_PLAYER_STATE.PLAYING) {
                pauseVideo()
                clearProgressTimer()
              }
            } catch (error) {
              // Ignore errors if player is not ready
            }
          }
        })
      },
      {
        // Use a threshold to pause when less than 50% visible
        threshold: 0.5,
        rootMargin: '0px',
      }
    )

    observer.observe(wrapperRef.current)

    return () => {
      observer.disconnect()
    }
  }, [isReady, pauseVideo, clearProgressTimer])

  return (
    <div ref={wrapperRef} className={`relative my-4 h-0 max-w-full overflow-hidden pb-[56.25%] ${className || ''}`}>
      <div
        ref={containerRef}
        className="absolute top-0 left-0 h-full w-full overflow-hidden rounded-lg bg-black"
        aria-label={`YouTube Video ${videoId}`}
      />
    </div>
  )
}
