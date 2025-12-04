'use client'

import { Card } from '@/components/ui'
import { Button, Input, Text, Textarea } from '@/components/ui/catalyst'
import { config } from '@/config/environment'
import clsx from 'clsx'
import { Mic, Radio, Square, Wifi, WifiOff } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type SyntheticEvent } from 'react'

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'recording' | 'reconnecting' | 'error'

const STABILITY_THRESHOLD = 0.7

export function SpeechToTextTester() {
  const [wsUrl, setWsUrl] = useState('')
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')
  const [statusMessage, setStatusMessage] = useState('Ready to start')
  const [finalTextBeforeCaret, setFinalTextBeforeCaret] = useState('')
  const [pendingText, setPendingText] = useState('')
  const [lastFinalTimestamp, setLastFinalTimestamp] = useState<Date | null>(null)
  const [streamCount, setStreamCount] = useState(0)

  const wsRef = useRef<WebSocket | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null) // Store stream separately for restarting
  // const finalTranscriptRef = useRef('')

  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const [textareaValue, setTextareaValue] = useState('')
  const textBeforeCaretRef = useRef('')
  const textAfterCaretRef = useRef('')

  // const setPendingText = useCallback((text: string) => {
  //   setPendingText1(text)

  // }, [])

  // Initialize default WebSocket URL
  useEffect(() => {
    const apiUrl = config.api.url
    // Convert http(s) to ws(s)
    const wsBaseUrl = apiUrl.replace(/^http/, 'ws')
    setWsUrl(`${wsBaseUrl}/audio/transcription/ws`)
  }, [])

  const getCommonPrefixLength = (a: string, b: string) => {
    const limit = Math.min(a.length, b.length)
    let i = 0
    while (i < limit && a[i] === b[i]) {
      i += 1
    }
    return i
  }

  const appendFinalSegment = useCallback((text: string) => {
    const normalized = (text || '').trim()
    if (!normalized) return

    // const current = finalTranscriptRef.current.trim()
    const current = textBeforeCaretRef.current
    let addition = normalized

    if (current) {
      if (normalized.startsWith(current)) {
        addition = normalized.slice(current.length).trimStart()
      } else if (current.startsWith(normalized)) {
        addition = ''
      } else {
        const prefixLen = getCommonPrefixLength(normalized, current)
        addition = normalized.slice(prefixLen).trimStart()
      }
    }

    const next = addition
      ? [current, addition].filter(Boolean).join(current && addition ? ' ' : ' ')
      : current || normalized

    // finalTranscriptRef.current = next
    textBeforeCaretRef.current = next
    setFinalTextBeforeCaret(next)
    setPendingText('')
    setLastFinalTimestamp(new Date())
  }, [])

  const updatePendingSegment = useCallback((text: string, stability?: number) => {
    if (typeof stability === 'number' && stability < STABILITY_THRESHOLD) {
      return
    }

    const normalized = (text || '').trim()
    if (!normalized) return

    // const confirmed = finalTranscriptRef.current.trim()
    const confirmed = textBeforeCaretRef.current

    if (!confirmed) {
      setPendingText(normalized)
      return
    }

    if (normalized.startsWith(confirmed)) {
      setPendingText(normalized.slice(confirmed.length).trimStart())
      return
    }

    const prefixLen = getCommonPrefixLength(normalized, confirmed)
    const remainder = normalized.slice(prefixLen).trimStart()
    setPendingText(remainder)
  }, [])

  const addTranscript = useCallback(
    (text: string, isFinal: boolean, stability?: number) => {
      if (isFinal) {
        appendFinalSegment(text)
      } else {
        updatePendingSegment(text, stability)
      }
    },
    [appendFinalSegment, updatePendingSegment]
  )

  const clearTranscript = useCallback(() => {
    // finalTranscriptRef.current = ''
    textBeforeCaretRef.current = ''
    textAfterCaretRef.current = ''
    setFinalTextBeforeCaret('')
    setPendingText('')
    setLastFinalTimestamp(null)
  }, [])

  // Restart MediaRecorder to send fresh WebM headers (needed after stream reconnect)
  const restartMediaRecorder = useCallback(() => {
    if (!mediaStreamRef.current || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      console.log('Cannot restart recorder - no stream or WebSocket not open')
      return
    }

    console.log('Restarting MediaRecorder to send fresh headers...')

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
    console.log('MediaRecorder restarted with fresh headers')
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

    setStatus('disconnected')
    setStatusMessage('Recording stopped')
  }, [])

  const startRecording = useCallback(async () => {
    try {
      // Reset stream metadata
      setStreamCount(0)
      setStatus('connecting')
      setStatusMessage('Connecting to WebSocket...')

      // Connect to WebSocket
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = async () => {
        setStatus('connected')
        setStatusMessage('Connected, starting microphone...')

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
          setStatusMessage('Recording... Speak now!')
        } catch (err) {
          const error = err as Error
          setStatus('error')
          setStatusMessage(`Microphone error: ${error.message}`)
          ws.close()
        }
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          console.log('Received:', msg)

          switch (msg.event) {
            case 'ready':
              console.log('Server ready')
              setStreamCount((c) => c + 1)
              // If we were reconnecting, go back to recording status
              setStatus((prev) => (prev === 'reconnecting' ? 'recording' : prev))
              setStatusMessage((prev) => (prev.includes('Reconnecting') ? 'Recording... Speak now!' : prev))
              break
            case 'transcript':
            case 'final':
              if (msg.data && msg.data.text) {
                addTranscript(msg.data.text, msg.event === 'final', msg.data.stability)
              }
              // Ensure we're showing recording status when receiving transcripts
              setStatus((prev) => (prev === 'reconnecting' ? 'recording' : prev))
              break
            case 'stream_ended':
              // Google stream closed, backend is reconnecting
              console.log('Stream ended, backend is reconnecting...')
              setStatus('reconnecting')
              setStatusMessage('Google stream ended - reconnecting...')
              break
            case 'reconnecting':
              // Backend is reconnecting the stream
              console.log('Stream reconnecting...')
              break
            case 'restart_recorder':
              // Server requests MediaRecorder restart to send fresh WebM headers
              console.log('Server requested MediaRecorder restart:', msg.data?.reason)
              restartMediaRecorder()
              break
            case 'error':
              setStatus('error')
              setStatusMessage(`Error: ${msg.data?.message || 'Unknown error'}`)
              break
          }
        } catch (err) {
          console.error('Failed to parse message:', err)
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        setStatus('error')
        setStatusMessage('WebSocket connection error')
      }

      ws.onclose = () => {
        // Only stop if we weren't expecting a close (reconnecting handles its own state)
        setStatusMessage('Connection closed')
        stopRecording()
      }
    } catch (err) {
      const error = err as Error
      setStatus('error')
      setStatusMessage(`Error: ${error.message}`)
    }
  }, [wsUrl, status, addTranscript, stopRecording, restartMediaRecorder])

  // const trimmedFinalBeforeCaret = finalTextBeforeCaret
  // const trimmedPending = pendingText
  // const combinedTranscript = [trimmedFinalBeforeCaret, trimmedPending, textAfterCaretRef.current]
  //   .filter(Boolean)
  //   .join(trimmedFinalBeforeCaret && trimmedPending ? ' ' : '')

  const combinedTranscript = useMemo(() => {
    const caret = (textBeforeCaretRef.current + pendingText).length
    requestAnimationFrame(() => {
      const textarea = textareaRef.current
      if (textarea) {
        textarea.selectionStart = caret
        textarea.selectionEnd = caret
      }
    })

    return [textBeforeCaretRef.current, pendingText, textAfterCaretRef.current]
      .filter(Boolean)
      .join(textBeforeCaretRef.current && (pendingText || textAfterCaretRef.current) ? ' ' : '')
  }, [finalTextBeforeCaret, pendingText])

  const isTranscriptFinal = !!combinedTranscript && !pendingText.trim()

  const isRecording = status === 'recording' || status === 'reconnecting'
  const isConnecting = status === 'connecting' || status === 'connected'
  const canStart = status === 'disconnected' || status === 'error'

  const getStatusIcon = () => {
    switch (status) {
      case 'disconnected':
        return <WifiOff className="size-4" />
      case 'connecting':
        return <Wifi className="size-4 animate-pulse" />
      case 'connected':
        return <Wifi className="size-4" />
      case 'recording':
        return <Radio className="size-4 animate-pulse text-red-500" />
      case 'reconnecting':
        return <Wifi className="size-4 animate-pulse text-amber-500" />
      case 'error':
        return <WifiOff className="size-4 text-red-500" />
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'disconnected':
        return 'border-slate-300 dark:border-slate-600'
      case 'connecting':
        return 'border-amber-400 dark:border-amber-500'
      case 'connected':
        return 'border-blue-400 dark:border-blue-500'
      case 'recording':
        return 'border-emerald-400 dark:border-emerald-500'
      case 'reconnecting':
        return 'border-amber-400 dark:border-amber-500'
      case 'error':
        return 'border-red-400 dark:border-red-500'
    }
  }

  const handleTextareaSelect = useCallback((event: SyntheticEvent<HTMLTextAreaElement>) => {
    const value = event.currentTarget.value
    const caret = event.currentTarget.selectionStart ?? value.length

    textBeforeCaretRef.current = value.slice(0, caret)
    textAfterCaretRef.current = value.slice(caret)

    console.log('handleTextareaSelect value: ', value)
    console.log('handleTextareaSelect caret: ', caret)
    console.log('handleTextareaSelect textBeforeCaretRef: ', textBeforeCaretRef.current)
    console.log('handleTextareaSelect textAfterCaretRef: ', textAfterCaretRef.current)
  }, [])

  const handleTextareaChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    const value = event.target.value
    const caret = event.target.selectionStart ?? value.length
    textBeforeCaretRef.current = value.slice(0, caret)
    textAfterCaretRef.current = value.slice(caret)

    console.log('handleTextareaChange textBeforeCaretRef: ', textBeforeCaretRef.current)
    console.log('handleTextareaChange textAfterCaretRef:', textAfterCaretRef.current)
    setTextareaValue(value)
    setFinalTextBeforeCaret(textBeforeCaretRef.current)
    requestAnimationFrame(() => {
      event.target.selectionStart = caret
      event.target.selectionEnd = caret
    })
  }, [])

  return (
    <div className="space-y-6">
      {/* Configuration */}
      <Card className="p-4">
        <div className="space-y-4">
          <Text className="font-medium text-slate-900 dark:text-slate-100">WebSocket Configuration</Text>
          <div>
            <label className="mb-1 block text-sm text-slate-500 dark:text-slate-400">WebSocket URL</label>
            <Input
              type="text"
              value={wsUrl}
              onChange={(e) => setWsUrl(e.target.value)}
              placeholder="ws://localhost:8000/audio/transcription/ws"
              disabled={!canStart}
            />
          </div>
        </div>
      </Card>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <Button
          color={isRecording ? 'red' : 'indigo'}
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isConnecting}
          className="min-w-[160px]"
        >
          {isRecording ? (
            <>
              <Square className="size-4" />
              Stop Recording
            </>
          ) : isConnecting ? (
            <>
              <Mic className="size-4 animate-pulse" />
              Connecting...
            </>
          ) : (
            <>
              <Mic className="size-4" />
              Start Recording
            </>
          )}
        </Button>

        {isRecording && (
          <div className="flex items-center gap-2">
            <span className="relative flex size-3">
              <span
                className={clsx(
                  'absolute inline-flex size-full animate-ping rounded-full opacity-75',
                  status === 'reconnecting' ? 'bg-amber-400' : 'bg-red-400'
                )}
              ></span>
              <span
                className={clsx(
                  'relative inline-flex size-3 rounded-full',
                  status === 'reconnecting' ? 'bg-amber-500' : 'bg-red-500'
                )}
              ></span>
            </span>
            <Text
              className={clsx(
                'text-sm',
                status === 'reconnecting' ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'
              )}
            >
              {status === 'reconnecting' ? 'Reconnecting stream...' : 'Recording in progress'}
            </Text>
            {streamCount > 1 && (
              <Text className="text-xs text-slate-400 dark:text-slate-500">(stream #{streamCount})</Text>
            )}
          </div>
        )}
      </div>

      {/* Status */}
      <Card className={clsx('border-l-4 p-4', getStatusColor())}>
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <Text className="text-slate-900 dark:text-slate-100">{statusMessage}</Text>
        </div>
      </Card>

      {/* Transcript */}
      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <Text className="font-medium text-slate-900 dark:text-slate-100">Transcription</Text>
          <Button plain onClick={clearTranscript} disabled={!combinedTranscript}>
            Clear text
          </Button>
        </div>
        <div
          className={clsx(
            'min-h-[160px] rounded-lg border-l-4 px-4 py-3',
            combinedTranscript
              ? isTranscriptFinal
                ? 'border-emerald-500 bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                : 'border-amber-500 bg-amber-50 text-slate-800 dark:bg-amber-900/20 dark:text-slate-100'
              : 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500'
          )}
        >
          {combinedTranscript ? (
            <>
              <Text className="text-base">{combinedTranscript}</Text>
              {isTranscriptFinal && lastFinalTimestamp && (
                <Text className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                  {lastFinalTimestamp.toLocaleTimeString()}
                </Text>
              )}
            </>
          ) : (
            <Text className="text-sm">Transcription will appear here...</Text>
          )}
        </div>

        <Textarea
          ref={textareaRef}
          value={combinedTranscript}
          onChange={handleTextareaChange}
          onSelect={handleTextareaSelect}
          onClick={handleTextareaSelect}
          placeholder="Transcription will appear here..."
          resizable
          className={clsx(
            'min-h-[200px]',
            isTranscriptFinal ? 'text-slate-900 dark:text-slate-100' : 'text-slate-800 dark:text-slate-100'
          )}
        />
      </Card>

      {/* Legend */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="size-3 rounded border-l-4 border-emerald-500 bg-white dark:bg-slate-800"></div>
          <Text className="text-sm text-slate-500 dark:text-slate-400">Final transcript</Text>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-3 rounded border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-900/20"></div>
          <Text className="text-sm text-slate-500 dark:text-slate-400">Interim result</Text>
        </div>
      </div>
    </div>
  )
}
