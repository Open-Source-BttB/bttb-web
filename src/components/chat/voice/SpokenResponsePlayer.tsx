'use client'

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react'
import { splitCompleteSentences } from './sentence-splitter'
import { TTSQueue } from './tts-queue'

interface SpokenResponsePlayerProps {
  agentId: string
  text?: string | null
  enabled?: boolean
  isPublicChat?: boolean
  bufferTargetSec?: number
  bufferMinSec?: number
  crossfadeMs?: number
  onPlayingChange?: (playing: boolean) => void
}

export interface SpokenResponsePlayerHandle {
  addDelta: (text: string) => void
  flush: () => void
  reset: () => void
  stopSpeaking: () => void
  pauseSpeaking: () => void
  resumeSpeaking: () => void
  isPlaying: () => boolean
}

const DEFAULTS = {
  bufferTargetSec: 6,
  bufferMinSec: 2,
  crossfadeMs: 80,
}

// function bufferHasSentence(s: string) {
//   return /[.!?…]+\s/.test(s)
// }

// splitCompleteSentences moved to sentence-splitter.ts for testability

const SpokenResponsePlayerInner = (
  {
    agentId,
    text,
    enabled = true,
    isPublicChat,
    bufferTargetSec = DEFAULTS.bufferTargetSec,
    bufferMinSec = DEFAULTS.bufferMinSec,
    crossfadeMs = DEFAULTS.crossfadeMs,
    onPlayingChange,
  }: SpokenResponsePlayerProps,
  ref: React.ForwardedRef<SpokenResponsePlayerHandle>
) => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const queueRef = useRef<TTSQueue | null>(null)
  const queueKeyRef = useRef<string>('')
  const pendingRef = useRef<string>('')
  const lastFlushAtRef = useRef<number>(0)

  const ensureQueue = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio()
    }
    const key = `${agentId}:${bufferTargetSec}:${bufferMinSec}:${crossfadeMs}:${isPublicChat ? 'public' : 'auth'}`
    if (!queueRef.current || queueKeyRef.current !== key) {
      queueRef.current?.destroy()
      queueRef.current = new TTSQueue(audioRef.current, {
        agentId,
        bufferTargetSec,
        bufferMinSec,
        crossfadeMs,
        isPublicChat,
      })
      queueKeyRef.current = key
    }
    return queueRef.current
  }, [agentId, bufferTargetSec, bufferMinSec, crossfadeMs, isPublicChat])

  const addDelta = useCallback(
    (delta: string) => {
      if (!delta) return
      const queue = ensureQueue()
      pendingRef.current += delta
      const now = Date.now()

      // Process all complete sentences now; queue will fetch when buffer is low
      const { sentences, remainder } = splitCompleteSentences(pendingRef.current)
      if (sentences.length > 0) {
        console.log('sentences:::::::', delta, sentences, remainder)
      }

      if (sentences.length > 0) {
        for (const sent of sentences) {
          queue.pushPending(sent)
        }
        pendingRef.current = remainder
        lastFlushAtRef.current = now
        return
      }

      // Conservative fallback: if buffer is getting too large, push what we have as sentences (queue will pace fetch)
      // {
      //   const tooLarge = pendingRef.current.length > 240
      //   const tooOld = now - lastFlushAtRef.current > 1600
      //   if (tooLarge || tooOld) {
      //     const { sentences: ss, remainder: rr } = splitCompleteSentences(pendingRef.current)
      //     if (ss.length > 0) {
      //       for (const sent of ss) queue.pushPending(sent)
      //       pendingRef.current = rr
      //       lastFlushAtRef.current = now
      //     } else {
      //       // No full sentence yet; avoid breaking words. Cut at last whitespace if possible.
      //       const buf = pendingRef.current
      //       const lastSpace = buf.lastIndexOf(' ')
      //       if (lastSpace > 20) {
      //         const safe = buf.slice(0, lastSpace).trim()
      //         const rest = buf.slice(lastSpace + 1)
      //         if (safe) {
      //           pendingRef.current = rest
      //           lastFlushAtRef.current = now
      //           queue.pushPending(safe)
      //         }
      //       } else {
      //         // As a last resort, push the whole buffer (may be short), to prevent starvation
      //         const chunk = buf.trim()
      //         if (chunk) {
      //           pendingRef.current = ''
      //           lastFlushAtRef.current = now
      //           queue.pushPending(chunk)
      //         }
      //       }
      //     }
      //   }
      // }
    },
    [ensureQueue]
  )

  const flush = useCallback(() => {
    const buf = pendingRef.current
    pendingRef.current = ''
    if (!buf.trim()) return
    const queue = ensureQueue()
    const { sentences, remainder } = splitCompleteSentences(buf)
    if (sentences.length > 0) {
      for (const sent of sentences) queue.pushPending(sent)
    }
    if (remainder.trim()) {
      queue.pushPending(remainder.trim())
    }
  }, [ensureQueue])

  const reset = useCallback(() => {
    pendingRef.current = ''
    lastFlushAtRef.current = 0
    if (queueRef.current) {
      queueRef.current.clear()
    }
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      addDelta,
      flush,
      reset,
      stopSpeaking: () => {
        try {
          queueRef.current?.cancelAll()
          pendingRef.current = ''
        } catch {}
      },
      pauseSpeaking: () => {
        try {
          queueRef.current?.pause()
        } catch {}
      },
      resumeSpeaking: () => {
        try {
          queueRef.current?.resume()
        } catch {}
      },
      isPlaying: () => {
        try {
          return !!queueRef.current?.isPlaying()
        } catch {
          return false
        }
      },
    }),
    [addDelta, flush, reset]
  )

  // Fallback: single-shot text input
  useEffect(() => {
    if (!text) return
    const queue = ensureQueue()
    queue.pushPending(text)
  }, [text, ensureQueue])

  useEffect(() => {
    const queue = ensureQueue()
    if (enabled) queue.start()
    else queue.stop()
    return () => {
      queue.stop()
    }
  }, [enabled, ensureQueue])

  // Notify parent about play/pause changes
  useEffect(() => {
    if (!onPlayingChange) return
    const audio = audioRef.current
    if (!audio) return
    const handlePlay = () => onPlayingChange(true)
    const handlePause = () => onPlayingChange(false)
    const handleEnded = () => onPlayingChange(false)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('ended', handleEnded)
    return () => {
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('ended', handleEnded)
    }
  }, [onPlayingChange])

  useEffect(() => {
    return () => {
      try {
        queueRef.current?.destroy()
        queueRef.current = null
        queueKeyRef.current = ''
        pendingRef.current = ''
        lastFlushAtRef.current = 0
      } catch {}
    }
  }, [])

  return null
}

export default forwardRef<SpokenResponsePlayerHandle, SpokenResponsePlayerProps>(SpokenResponsePlayerInner)
