'use client'

import { ensureYoutubeScript, YOUTUBE_PLAYER_STATE, type YoutubePlayer } from '@/lib/utils/youtube-utils'
import { useCallback, useEffect, useRef, useState } from 'react'

export type YouTubePlayerEvent = 'ready' | 'start' | 'play' | 'pause' | '25' | '50' | '75' | 'complete'

interface UseYouTubePlayerCoreParams {
  containerRef: React.RefObject<HTMLDivElement | null>
  videoId: string
  autoPlay?: boolean
  muted?: boolean
  onEvent?: (event: YouTubePlayerEvent) => void
}

const progressMilestones = [0.25, 0.5, 0.75]
const SEEK_JUMP_THRESHOLD = 0.1 // 10% jump treated as seek; suppress milestone emits

export function useYouTubePlayerCore({
  containerRef,
  videoId,
  autoPlay = false,
  muted = false,
  onEvent,
}: UseYouTubePlayerCoreParams) {
  const playerRef = useRef<YoutubePlayer | null>(null)
  const reportedMilestonesRef = useRef<Set<number>>(new Set())
  const progressTimerRef = useRef<number | null>(null)
  const hasStartedRef = useRef(false)
  const lastRatioRef = useRef(0)
  const onEventRef = useRef(onEvent)
  const [isReady, setIsReady] = useState(false)

  onEventRef.current = onEvent

  const emit = useCallback((event: YouTubePlayerEvent) => {
    onEventRef.current?.(event)
  }, [])

  const clearProgressTimer = useCallback(() => {
    if (progressTimerRef.current) {
      window.clearInterval(progressTimerRef.current)
      progressTimerRef.current = null
    }
  }, [])

  const pauseVideo = useCallback(() => {
    const player = playerRef.current
    if (player && typeof player.pauseVideo === 'function') {
      try {
        const state = player.getPlayerState()
        if (state === YOUTUBE_PLAYER_STATE.PLAYING) {
          player.pauseVideo()
        }
      } catch (error) {
        console.error('Error pausing video:', error)
      }
    }
  }, [])

  const startProgressTimer = useCallback(() => {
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

      const delta = ratio - lastRatioRef.current
      if (delta > SEEK_JUMP_THRESHOLD) {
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
  }, [clearProgressTimer, emit])

  useEffect(() => {
    let mounted = true
    reportedMilestonesRef.current.clear()
    hasStartedRef.current = false
    lastRatioRef.current = 0
    setIsReady(false)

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
          mute: muted ? 1 : 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: (event) => {
            if (!mounted) return

            const targetPlayer = event.target
            playerRef.current = targetPlayer

            if (muted) {
              targetPlayer.mute()
            } else {
              targetPlayer.unMute()
              targetPlayer.setVolume(100)
            }

            setIsReady(true)
            emit('ready')
          },
          onStateChange: (event) => {
            if (!mounted) return

            const data = event.data
            switch (data) {
              case YOUTUBE_PLAYER_STATE.ENDED:
                emit('complete')
                clearProgressTimer()
                break
              case YOUTUBE_PLAYER_STATE.PLAYING:
                if (!hasStartedRef.current) {
                  emit('start')
                  hasStartedRef.current = true
                } else {
                  emit('play')
                }
                startProgressTimer()
                break
              case YOUTUBE_PLAYER_STATE.PAUSED:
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
      if (playerRef.current) {
        try {
          playerRef.current.destroy()
        } catch (error) {
          console.error('Error destroying player:', error)
        }
        playerRef.current = null
      }
    }
  }, [containerRef, videoId, autoPlay, muted, emit, clearProgressTimer, startProgressTimer])

  return {
    playerRef,
    isReady,
    pauseVideo,
    clearProgressTimer,
  }
}
