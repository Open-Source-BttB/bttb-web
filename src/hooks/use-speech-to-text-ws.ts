'use client'

import { config } from '@/config/environment'
import { useCallback, useEffect, useRef, useState } from 'react'

export type STTConnectionStatus = 'idle' | 'connecting' | 'connected' | 'recording' | 'reconnecting' | 'error'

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

export function useSpeechToTextWS(options: UseSpeechToTextWSOptions = {}): UseSpeechToTextWSReturn {
  const { onTranscript, onError, onStatusChange } = options

  const [status, setStatus] = useState<STTConnectionStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [streamCount, setStreamCount] = useState(0)

  const wsRef = useRef<WebSocket | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)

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

    console.log('[useSpeechToTextWS] Restarting MediaRecorder to send fresh headers...')

    // Stop the current recorder if running
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }

    // Determine best supported MIME type
    let mimeType = 'audio/webm;codecs=opus'
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'audio/webm'
    }
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'audio/mp4'
    }

    // Create a new MediaRecorder with the same stream
    const mediaRecorder = new MediaRecorder(mediaStreamRef.current, { mimeType })
    mediaRecorderRef.current = mediaRecorder

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0 && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(event.data)
      }
    }

    // Start with fresh headers
    mediaRecorder.start(100)
    console.log('[useSpeechToTextWS] MediaRecorder restarted with fresh headers')
  }, [])

  const stopRecording = useCallback(() => {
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
          let mimeType = 'audio/webm;codecs=opus'
          if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = 'audio/webm'
          }
          if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = 'audio/mp4'
          }

          const mediaRecorder = new MediaRecorder(stream, { mimeType })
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
              setStatus((prev) => (prev === 'reconnecting' ? 'recording' : prev))
              break
            case 'transcript':
            case 'final':
              if (msg.data && msg.data.text) {
                onTranscript?.(msg.data.text, msg.event === 'final', msg.data.stability)
              }
              // Ensure we're showing recording status when receiving transcripts
              setStatus((prev) => (prev === 'reconnecting' ? 'recording' : prev))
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
        console.error('[useSpeechToTextWS] WebSocket error:', wsError)
        setStatus('error')
        setError('WebSocket connection error')
        onError?.('WebSocket connection error')
      }

      ws.onclose = () => {
        // Only stop if we weren't expecting a close (reconnecting handles its own state)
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
    isRecording: status === 'recording' || status === 'reconnecting',
    isReconnecting: status === 'reconnecting',
  }
}
