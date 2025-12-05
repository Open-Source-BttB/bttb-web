'use client'

import { STTConnectionStatus, useSpeechToTextWS } from '@/hooks/use-speech-to-text-ws'
import { useTranscriptManager } from '@/hooks/use-transcript-manager'
import { forwardRef, useCallback, useEffect, useImperativeHandle, type ChangeEvent, type SyntheticEvent } from 'react'
import STTButtonWS from './stt-button-ws'

export interface SpeechToTextV2Props {
  /** Called whenever the combined transcript changes. Includes caret position for cursor restoration. */
  onTranscriptChange?: (text: string, caretPosition: number) => void
  /** Called when an error occurs */
  onError?: (message: string) => void
  /** Called when recording status changes */
  onStatusChange?: (status: STTConnectionStatus) => void
  /** Optional custom render for the button */
  children?: (args: SpeechToTextV2RenderArgs) => React.ReactNode
}

export interface SpeechToTextV2RenderArgs {
  status: STTConnectionStatus
  isRecording: boolean
  isReconnecting: boolean
  combinedTranscript: string
  hasPendingText: boolean
  error: string | null
  toggleRecording: () => void
  clearTranscript: () => void
  handleTextareaChange: (event: ChangeEvent<HTMLTextAreaElement>) => void
  handleTextareaSelect: (event: SyntheticEvent<HTMLTextAreaElement>) => void
  getCaretPosition: () => number
}

export interface SpeechToTextV2Handle {
  startRecording: () => Promise<void>
  stopRecording: () => void
  clearTranscript: () => void
  setTranscript: (value: string, caretPosition?: number) => void
  getTranscript: () => string
  isRecording: boolean
  status: STTConnectionStatus
}

const SpeechToTextV2 = forwardRef<SpeechToTextV2Handle, SpeechToTextV2Props>(function SpeechToTextV2(
  { onTranscriptChange, onError, onStatusChange, children },
  ref
) {
  // Use the WebSocket hook for recording
  const { status, error, startRecording, stopRecording, isRecording, isReconnecting } = useSpeechToTextWS({
    onTranscript: (text, isFinal, stability) => {
      if (isFinal) {
        appendFinalSegment(text)
      } else {
        updatePendingSegment(text, stability)
      }
    },
    onError,
    onStatusChange,
  })

  // Use the transcript manager hook
  const {
    combinedTranscript,
    hasPendingText,
    appendFinalSegment,
    updatePendingSegment,
    clearTranscript,
    setTranscript,
    handleTextareaSelect,
    handleTextareaChange,
    getCaretPosition,
  } = useTranscriptManager()

  // Notify parent when transcript changes
  useEffect(() => {
    onTranscriptChange?.(combinedTranscript, getCaretPosition())
  }, [combinedTranscript, onTranscriptChange, getCaretPosition])

  // Toggle recording on/off
  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }, [isRecording, startRecording, stopRecording])

  // Expose imperative handle
  useImperativeHandle(
    ref,
    () => ({
      startRecording,
      stopRecording,
      clearTranscript,
      setTranscript,
      getTranscript: () => combinedTranscript,
      isRecording,
      status,
    }),
    [startRecording, stopRecording, clearTranscript, setTranscript, combinedTranscript, isRecording, status]
  )

  // Render with custom children if provided
  if (children) {
    return (
      <>
        {children({
          status,
          isRecording,
          isReconnecting,
          combinedTranscript,
          hasPendingText,
          error,
          toggleRecording,
          clearTranscript,
          handleTextareaChange,
          handleTextareaSelect,
          getCaretPosition,
        })}
      </>
    )
  }

  // Default render: just the button
  return <STTButtonWS status={status} onClick={toggleRecording} />
})

export default SpeechToTextV2
