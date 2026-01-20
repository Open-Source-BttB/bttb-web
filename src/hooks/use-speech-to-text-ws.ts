'use client'

import { config } from '@/config/environment'
import { useCallback, useEffect, useRef, useState } from 'react'

export type STTConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'recording'
  | 'reconnecting'
  | 'restarting'
  | 'error'

export interface UseSpeechToTextWSOptions {
  onTranscript?: (text: string, isFinal: boolean, stability?: number) => void
  onError?: (message: string) => void
  onStatusChange?: (status: STTConnectionStatus) => void
}

export interface UseSpeechToTextWSReturn {
  status: STTConnectionStatus
  error: string | null
  streamCount: number
  startRecording: () => Promise<void>
  stopRecording: () => void
  isRecording: boolean
  isReconnecting: boolean
}

/**
 * Determines the best supported MIME type for MediaRecorder.
 * Prioritizes WebM with Opus codec, falling back to MP4 for iOS/Safari.
 */
function getBestMimeType(): string | undefined {
  if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
    return 'audio/webm;codecs=opus'
  }
  if (MediaRecorder.isTypeSupported('audio/webm')) {
    return 'audio/webm'
  }
  if (MediaRecorder.isTypeSupported('audio/mp4')) {
    return 'audio/mp4'
  }
  if (MediaRecorder.isTypeSupported('audio/mp3')) {
    return 'audio/mp3'
  }
  // Let browser choose (fallback for iOS)
  return undefined
}

export function useSpeechToTextWS(options: UseSpeechToTextWSOptions = {}): UseSpeechToTextWSReturn {
  const { onTranscript, onError, onStatusChange } = options

  const [status, setStatus] = useState<STTConnectionStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [streamCount, setStreamCount] = useState(0)

  const wsRef = useRef<WebSocket | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const restartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Build WebSocket URL from API config
  const wsUrl = useRef<string>('')
  useEffect(() => {
    const apiUrl = config.api.url
    const wsBaseUrl = apiUrl.replace(/^http/, 'ws')
    wsUrl.current = `${wsBaseUrl}/audio/transcription/ws`
  }, [])

  // Notify status changes
  useEffect(() => {
    onStatusChange?.(status)
  }, [status, onStatusChange])

  // Restart MediaRecorder to send fresh WebM headers (needed after stream reconnect)
  const restartMediaRecorder = useCallback(() => {
    if (!mediaStreamRef.current || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      console.log('[useSpeechToTextWS] Cannot restart recorder - no stream or WebSocket not open')
      return
    }

    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current)
      restartTimeoutRef.current = null
    }

    setStatus('restarting')
    console.log('[useSpeechToTextWS] Restarting MediaRecorder to send fresh headers...')

    // Stop the current recorder if running
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }

    // Determine best supported MIME type
    const mimeType = getBestMimeType()
    console.log('[useSpeechToTextWS] Using MIME type:', mimeType || 'browser default')






    // Create a new MediaRecorder with the same stream
    const mediaRecorder = new MediaRecorder(mediaStreamRef.current, mimeType ? { mimeType } : undefined)
    mediaRecorderRef.current = mediaRecorder

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0 && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(event.data)
      }
    }

    // Start with fresh headers
    mediaRecorder.start(100)
    restartTimeoutRef.current = setTimeout(() => {
      setStatus('recording')
      restartTimeoutRef.current = null
    }, 400)
    console.log('[useSpeechToTextWS] MediaRecorder restarted with fresh headers')
  }, [])

  const stopRecording = useCallback(() => {
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current)
      restartTimeoutRef.current = null
    }

    // Stop media recorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    mediaRecorderRef.current = null

    // Stop all tracks on the media stream
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop())
      mediaStreamRef.current = null
    }

    // Close WebSocket
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      try {
        wsRef.current.send(JSON.stringify({ action: 'stop' }))
      } catch {
        // Ignore send errors during cleanup
      }
      wsRef.current.close()
    }
    wsRef.current = null

    setStatus('idle')
    setError(null)
  }, [])

  const startRecording = useCallback(async () => {
    try {
      // Reset stream metadata
      setStreamCount(0)
      setStatus('connecting')
      setError(null)

      // Connect to WebSocket
      const ws = new WebSocket(wsUrl.current)
      wsRef.current = ws

      ws.onopen = async () => {
        setStatus('connected')

        try {
          // Get microphone access
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              channelCount: 1,
              sampleRate: 16000,
              echoCancellation: true,
              noiseSuppression: true,
            },
          })

          // Store stream for potential restart
          mediaStreamRef.current = stream

          // Determine best supported MIME type
          const mimeType = getBestMimeType()
          console.log('[useSpeechToTextWS] Using MIME type:', mimeType || 'browser default')

          const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)





          mediaRecorderRef.current = mediaRecorder

          mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0 && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
              wsRef.current.send(event.data)
            }
          }

          // Send audio chunks every 100ms
          mediaRecorder.start(100)

          setStatus('recording')
        } catch (err) {
          const error = err as Error
          setStatus('error')
          setError(`Microphone error: ${error.message}`)
          onError?.(`Microphone error: ${error.message}`)
          ws.close()
        }
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          console.log('[useSpeechToTextWS] Received:', msg)

          switch (msg.event) {
            case 'ready':
              console.log('[useSpeechToTextWS] Server ready')
              setStreamCount((c) => c + 1)
              // If we were reconnecting, go back to recording status
              setStatus((prev) => {
                if (prev === 'reconnecting' || prev === 'restarting') {
                  if (restartTimeoutRef.current) {
                    clearTimeout(restartTimeoutRef.current)
                    restartTimeoutRef.current = null
                  }
                  return 'recording'
                }
                return prev
              })
              break
            case 'transcript':
            case 'final':
              if (msg.data && msg.data.text) {
                onTranscript?.(msg.data.text, msg.event === 'final', msg.data.stability)
              }
              // Ensure we're showing recording status when receiving transcripts
              setStatus((prev) => {
                if (prev === 'reconnecting' || prev === 'restarting') {
                  if (restartTimeoutRef.current) {
                    clearTimeout(restartTimeoutRef.current)
                    restartTimeoutRef.current = null
                  }
                  return 'recording'
                }
                return prev
              })
              break
            case 'stream_ended':
              // Google stream closed, backend is reconnecting
              console.log('[useSpeechToTextWS] Stream ended, backend is reconnecting...')
              setStatus('reconnecting')
              break
            case 'reconnecting':
              // Backend is reconnecting the stream
              console.log('[useSpeechToTextWS] Stream reconnecting...')
              break
            case 'restart_recorder':
              // Server requests MediaRecorder restart to send fresh WebM headers
              console.log('[useSpeechToTextWS] Server requested MediaRecorder restart:', msg.data?.reason)
              restartMediaRecorder()
              break
            case 'error':
              setStatus('error')
              const errorMsg = msg.data?.message || 'Unknown error'
              setError(errorMsg)
              onError?.(errorMsg)
              break
          }
        } catch (err) {
          console.error('[useSpeechToTextWS] Failed to parse message:', err)
        }
      }

      ws.onerror = (wsError) => {
        console.warn('[useSpeechToTextWS] WebSocket error event (may be non-fatal on iOS):', wsError)
        // On iOS/Safari, onerror can fire for non-fatal reasons
        // Only treat as error if the connection is actually closed
        // The onclose handler will handle cleanup
      }

      ws.onclose = (closeEvent) => {
        console.log('[useSpeechToTextWS] WebSocket closed:', closeEvent.code, closeEvent.reason)

        // Normal close codes that shouldn't show errors:
        // 1000: Normal closure
        // 1001: Going away (server/client navigating away)
        // 1006: Abnormal closure (very common on mobile - network switches, backgrounding, etc.) -- fixed on backend to avoid this code
        const normalCloseCodes = [1000, 1001]

        if (!normalCloseCodes.includes(closeEvent.code)) {
          // Only show error for actual problem codes (1011 = server error, 1015 = TLS failure, etc.)
          setStatus('error')
          setError(`Connection closed unexpectedly (code: ${closeEvent.code})`)
          onError?.(`Connection closed unexpectedly (code: ${closeEvent.code})`)
        }

        stopRecording()
      }
    } catch (err) {
      const error = err as Error
      setStatus('error')
      setError(error.message)
      onError?.(error.message)
    }
  }, [onTranscript, onError, stopRecording, restartMediaRecorder])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRecording()
    }
  }, [stopRecording])

  return {
    status,
    error,
    streamCount,
    startRecording,
    stopRecording,
    isRecording: status === 'recording' || status === 'reconnecting' || status === 'restarting',
    isReconnecting: status === 'reconnecting' || status === 'restarting',
  }
}

