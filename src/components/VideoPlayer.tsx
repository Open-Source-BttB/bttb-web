'use client'

import { Text } from '@/ui-kit'
import clsx from 'clsx'
import { useEffect, useMemo, useRef, useState } from 'react'

export type VideoPlayerEvent = 'ready' | 'start' | 'play' | 'pause' | '25' | '50' | '75' | 'complete'

interface VideoPlayerProps {
  title: string
  videoId: string
  autoPlay?: boolean
  muted?: boolean
  className?: string
  onEvent?: (event: VideoPlayerEvent) => void
}

interface YoutubePlayer {
  playVideo: () => void
  pauseVideo: () => void
  mute: () => void
  unMute: () => void
  setVolume: (volume: number) => void
  getDuration: () => number
  getCurrentTime: () => number
  getPlayerState: () => number
  loadVideoById: (opts: { videoId: string }) => void
  addEventListener: (type: string, listener: (event: any) => void) => void
  destroy: () => void
}

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId: string
          playerVars?: Record<string, unknown>
          events?: {
            onReady?: (event: { target: YoutubePlayer }) => void
            onStateChange?: (event: { target: YoutubePlayer; data: number }) => void
          }
        }
      ) => YoutubePlayer
      PlayerState?: {
        UNSTARTED: -1
        ENDED: 0
        PLAYING: 1
        PAUSED: 2
        BUFFERING: 3
        CUED: 5
      }
    }
  }
}

const YT_SRC = 'https://www.youtube.com/iframe_api'

const ensureYoutubeScript = () => {
  if (window.YT?.Player) {
    return Promise.resolve()
  }

  if (document.getElementById('youtube-iframe-api')) {
    return new Promise<void>((resolve) => {
      window.onYouTubeIframeAPIReady = () => resolve()
    })
  }

  return new Promise<void>((resolve) => {
    const tag = document.createElement('script')
    tag.id = 'youtube-iframe-api'
    tag.src = YT_SRC
    tag.async = true
    document.body.appendChild(tag)

    window.onYouTubeIframeAPIReady = () => resolve()
  })
}

const progressMilestones = [0.25, 0.5, 0.75]
const SEEK_JUMP_THRESHOLD = 0.1 // 10% jump treated as seek; suppress milestone emits

export function VideoPlayer({ title, videoId, autoPlay = false, muted = false, className, onEvent }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const playerRef = useRef<YoutubePlayer | null>(null)
  const reportedMilestonesRef = useRef<Set<number>>(new Set())
  const progressTimerRef = useRef<number | null>(null)
  const hasStartedRef = useRef(false)
  const onEventRef = useRef(onEvent)
  const [isMuted, setIsMuted] = useState(muted)
  const lastRatioRef = useRef(0)

  // Keep the ref updated with the latest onEvent
  onEventRef.current = onEvent

  const emit = (event: VideoPlayerEvent) => {
    onEventRef.current?.(event)
  }

  const fallback = useMemo(
    () => (
      <div className={clsx('aspect-video w-full overflow-hidden bg-black', className)}>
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

  const clearProgressTimer = () => {
    if (progressTimerRef.current) {
      window.clearInterval(progressTimerRef.current)
      progressTimerRef.current = null
    }
  }

  const startProgressTimer = () => {
    clearProgressTimer()
    progressTimerRef.current = window.setInterval(() => {
      const player = playerRef.current
      if (!player || typeof player.getDuration !== 'function') {
        return
      }

      const duration = player.getDuration()
      if (!duration || duration <= 0) {
        return
      }

      if (typeof player.getCurrentTime !== 'function') {
        return
      }

      const current = player.getCurrentTime()
      const ratio = duration ? current / duration : 0

      // Detect forward seek jumps and suppress milestone emits
      const delta = ratio - lastRatioRef.current
      if (delta > SEEK_JUMP_THRESHOLD) {
        // Mark any milestones below or equal to current ratio as reported without emitting
        progressMilestones.forEach((milestone) => {
          if (ratio >= milestone) {
            reportedMilestonesRef.current.add(milestone)
          }
        })
        lastRatioRef.current = ratio
        return
      }

      progressMilestones.forEach((milestone) => {
        if (ratio >= milestone && !reportedMilestonesRef.current.has(milestone)) {
          reportedMilestonesRef.current.add(milestone)
          switch (milestone) {
            case 0.25:
              emit('25')
              break
            case 0.5:
              emit('50')
              break
            case 0.75:
              emit('75')
              break
            default:
              break
          }
        }
      })
      lastRatioRef.current = ratio
    }, 500)
  }

  useEffect(() => {
    let mounted = true
    reportedMilestonesRef.current.clear()
    hasStartedRef.current = false
    lastRatioRef.current = 0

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
          autoplay: autoPlay ? 1 : 0,
          mute: isMuted ? 1 : 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: (event) => {
            const player = event.target
            playerRef.current = player

            // Set up mute/unmute and volume after player is ready
            if (isMuted) {
              setIsMuted(true)
              player.mute()
            } else {
              setIsMuted(false)
              player.unMute()
              player.setVolume(100)
            }

            emit('ready')
          },
          onStateChange: (event) => {
            const data = event.data
            switch (data) {
              case 0: // ended
                emit('complete')
                clearProgressTimer()
                break
              case 1: // playing
                if (!hasStartedRef.current) {
                  emit('start')
                  hasStartedRef.current = true
                } else {
                  emit('play')
                }
                reportedMilestonesRef.current.delete(1)
                startProgressTimer()
                break
              case 2: // paused
                emit('pause')
                clearProgressTimer()
                break
              default:
                break
            }
          },
        },
      })

      playerRef.current = player
    }

    initialize()

    return () => {
      mounted = false
      clearProgressTimer()
    }
  }, [autoPlay, muted, videoId])

  useEffect(() => {
    const player = playerRef.current
    if (!player || !videoId || typeof player.loadVideoById !== 'function') {
      return
    }

    reportedMilestonesRef.current.clear()
    hasStartedRef.current = false
    lastRatioRef.current = 0
    player.loadVideoById({ videoId })
  }, [videoId])

  return (
    <div
      ref={containerRef}
      className={clsx('aspect-video w-full overflow-hidden bg-black', className)}
      aria-label={title}
    />
  )
}
