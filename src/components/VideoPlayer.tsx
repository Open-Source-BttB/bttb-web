'use client'

import { Text } from '@/ui-components/text'
import clsx from 'clsx'
import { useEffect, useMemo, useRef } from 'react'

export type VideoPlayerEvent = 'ready' | 'start' | 'play' | 'pause' | 'quarter' | 'half' | 'three-quarter' | 'complete'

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
  loadVideoById: (opts: { videoId: string }) => void
  addEventListener: (type: string, listener: (event: any) => void) => void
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
          events?: Record<string, (event: { target: YoutubePlayer }) => void>
        }
      ) => YoutubePlayer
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

export function VideoPlayer({ title, videoId, autoPlay = false, muted = false, className, onEvent }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const playerRef = useRef<YoutubePlayer | null>(null)
  const reportedMilestonesRef = useRef<Set<number>>(new Set())
  const progressTimerRef = useRef<number | null>(null)
  const hasStartedRef = useRef(false)

  const emit = (event: VideoPlayerEvent) => {
    onEvent?.(event)
  }

  const fallback = useMemo(
    () => (
      <div className={clsx('aspect-video w-full overflow-hidden rounded-b-2xl bg-black', className)}>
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
      if (!player) {
        return
      }

      const duration = player.getDuration()
      if (!duration || duration <= 0) {
        return
      }

      const current = player.getCurrentTime()
      const ratio = duration ? current / duration : 0

      progressMilestones.forEach((milestone) => {
        if (ratio >= milestone && !reportedMilestonesRef.current.has(milestone)) {
          reportedMilestonesRef.current.add(milestone)
          switch (milestone) {
            case 0.25:
              emit('quarter')
              break
            case 0.5:
              emit('half')
              break
            case 0.75:
              emit('three-quarter')
              break
            default:
              break
          }
        }
      })
    }, 500)
  }

  useEffect(() => {
    let mounted = true
    reportedMilestonesRef.current.clear()
    hasStartedRef.current = false

    const initialize = async () => {
      await ensureYoutubeScript()
      if (!mounted || !containerRef.current || !window.YT?.Player) {
        return
      }

      const player = new window.YT.Player(containerRef.current, {
        videoId,
        playerVars: {
          playsinline: 1,
          autoplay: autoPlay ? 1 : 0,
          mute: muted ? 1 : 0,
          controls: 1,
        },
      })

      playerRef.current = player

      const handleStateChange = ({ data }: { data: number }) => {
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
      }

      player.addEventListener('onStateChange', handleStateChange)

      playerRef.current = player

      if (muted) {
        player.mute()
      } else {
        player.unMute()
        player.setVolume(100)
      }

      emit('ready')

      if (autoPlay) {
        player.playVideo()
      }
    }

    initialize()

    return () => {
      mounted = false
      clearProgressTimer()
    }
  }, [autoPlay, muted, videoId])

  useEffect(() => {
    const player = playerRef.current
    if (!player || !videoId) {
      return
    }

    reportedMilestonesRef.current.clear()
    hasStartedRef.current = false
    player.loadVideoById({ videoId })
    if (autoPlay) {
      player.playVideo()
    }
  }, [autoPlay, videoId])

  useEffect(() => {
    const player = playerRef.current
    if (!player) {
      return
    }

    if (muted) {
      player.mute()
    } else {
      player.unMute()
      player.setVolume(100)
    }
  }, [muted])

  return (
    <div
      ref={containerRef}
      className={clsx('aspect-video w-full overflow-hidden rounded-b-2xl bg-black', className)}
      aria-label={title}
    />
  )
}
