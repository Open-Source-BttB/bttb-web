'use client'

import { ensureYoutubeScript, YOUTUBE_PLAYER_STATE, type YoutubePlayer } from '@/lib/utils/youtube-utils'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useYoutubePlayer } from './youtube-player-context'

interface InlineYoutubePlayerProps {
  videoId: string
  playerId: string
  className?: string
}

export function InlineYoutubePlayer({ videoId, playerId, className }: InlineYoutubePlayerProps) {
  const { activePlayerId, setActivePlayer, registerPlayer } = useYoutubePlayer()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const playerRef = useRef<YoutubePlayer | null>(null)
  const [isReady, setIsReady] = useState(false)

  const pauseVideo = useCallback(() => {
    if (playerRef.current && typeof playerRef.current.pauseVideo === 'function') {
      try {
        const state = playerRef.current.getPlayerState()
        if (state === YOUTUBE_PLAYER_STATE.PLAYING) {
          playerRef.current.pauseVideo()
        }
      } catch (error) {
        console.error('Error pausing video:', error)
      }
    }
  }, [])

  const handlePlay = useCallback(() => {
    setActivePlayer(playerId)
  }, [playerId, setActivePlayer])

  useEffect(() => {
    let mounted = true

    const initialize = async () => {
      await ensureYoutubeScript()
      if (!mounted || !containerRef.current || !window.YT?.Player) {
        return
      }

      if (playerRef.current) {
        playerRef.current.destroy()
      }

      const player = new window.YT.Player(containerRef.current, {
        videoId,
        playerVars: {
          playsinline: 1,
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: (event) => {
            if (!mounted) return
            playerRef.current = event.target
            setIsReady(true)
          },
          onStateChange: (event) => {
            if (!mounted) return
            const state = event.data
            if (state === YOUTUBE_PLAYER_STATE.PLAYING) {
              handlePlay()
            }
          },
        },
      })

      playerRef.current = player
    }

    initialize()

    return () => {
      mounted = false
      if (playerRef.current) {
        try {
          playerRef.current.destroy()
        } catch (error) {
          console.error('Error destroying player:', error)
        }
        playerRef.current = null
      }
    }
  }, [videoId, handlePlay])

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
    }
  }, [activePlayerId, playerId, pauseVideo, isReady])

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
  }, [isReady, pauseVideo])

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
