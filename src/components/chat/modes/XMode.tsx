'use client'

import SpeechToTextV2, { SpeechToTextV2Handle } from '@/components/chat/voice/SpeechToTextV2'
import SpokenResponsePlayer, { SpokenResponsePlayerHandle } from '@/components/chat/voice/SpokenResponsePlayer'
import STTButtonWS from '@/components/chat/voice/stt-button-ws'
import useConversationStore from '@/stores/useConversationStore'
import { ArrowUp, ListRestart, Volume2, VolumeX, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BaseModeProps } from '../types'

export default function XMode({ conversationId, agentId, onSendText, onOpenChangeMode }: BaseModeProps) {
  /** Textarea state */
  const [value, setValue] = useState('')
  const [isComposing, setIsComposing] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  /** Flag to prevent circular updates between manual edits and transcript changes */
  const isManualEditRef = useRef(false)
  const isClearingRef = useRef(false)

  /** STT component ref */
  const sttRef = useRef<SpeechToTextV2Handle | null>(null)

  /** Playback state */
  const spokenRef = useRef<SpokenResponsePlayerHandle | null>(null)
  const [playbackEnabled, setPlaybackEnabled] = useState(true)
  const { setSpokenPlayerRef, setSpeakBackEnabled, composerPrefillText, composerPrefillToken, clearComposerPrefill } =
    useConversationStore()

  // Connect SpokenResponsePlayer to store
  useEffect(() => {
    setSpokenPlayerRef(spokenRef as unknown as React.RefObject<SpokenResponsePlayerHandle>)
    setSpeakBackEnabled(playbackEnabled)
    return () => setSpokenPlayerRef(null)
  }, [setSpokenPlayerRef, setSpeakBackEnabled, playbackEnabled])

  // Auto-grow textarea up to a viewport-based max height
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const viewportMax = Math.max(Math.min(window.innerHeight * 0.25, 200), 80)
    el.style.maxHeight = `${viewportMax}px`
    el.style.height = `${Math.min(el.scrollHeight, viewportMax)}px`
  }, [value])

  useEffect(() => {
    if (!composerPrefillToken || !composerPrefillText) return
    setValue(composerPrefillText)
    sttRef.current?.setTranscript(composerPrefillText)
    clearComposerPrefill()
    requestAnimationFrame(() => {
      textareaRef.current?.focus()
    })
  }, [composerPrefillText, composerPrefillToken, clearComposerPrefill])

  const canSend = value.trim().length > 0

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      const message = value.trim()
      if (!message) return

      // Stop recording if active
      if (sttRef.current?.isRecording) {
        sttRef.current.stopRecording()
      }

      // Clear and send
      isClearingRef.current = true
      setValue('')
      sttRef.current?.clearTranscript()
      requestAnimationFrame(() => {
        isClearingRef.current = false
      })
      await onSendText(message)
    },
    [value, onSendText]
  )

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
        e.preventDefault()
        if (canSend) handleSubmit(e as unknown as React.FormEvent)
      }
    },
    [canSend, isComposing, handleSubmit]
  )

  const handleClear = useCallback(() => {
    setValue('')
    sttRef.current?.clearTranscript()
  }, [])

  const togglePlayback = useCallback(() => {
    setPlaybackEnabled((prev) => {
      const next = !prev
      if (!next) {
        spokenRef.current?.stopSpeaking()
      }
      return next
    })
  }, [])

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <SpeechToTextV2
        ref={sttRef}
        onTranscriptChange={(text, caretPosition) => {
          // Only update value from transcript changes when NOT manually editing
          if (isClearingRef.current) return
          if (!isManualEditRef.current) {
            setValue(text)
            // Restore caret position after value update
            if (typeof caretPosition === 'number') {
              requestAnimationFrame(() => {
                const textarea = textareaRef.current
                if (textarea) {
                  textarea.selectionStart = caretPosition
                  textarea.selectionEnd = caretPosition
                }
              })
            }
          }
        }}
        onError={(msg) => {
          console.error('[XMode] STT Error:', msg)
        }}
      >
        {({ status, isRecording, toggleRecording, combinedTranscript, getCaretPosition, handleTextareaSelect }) => (
          <div className="relative w-full overflow-hidden rounded-3xl bg-white px-2 pb-14 shadow-sm ring-1 ring-gray-200 @[480px]:px-3 dark:bg-[#303030] dark:ring-gray-700">
            {/* Textarea for message input/editing */}
            <div className="relative z-10">
              <textarea
                ref={textareaRef}
                dir="auto"
                aria-label="Message input"
                placeholder="Type a message or use the mic to dictate"
                className="mb-3 w-full bg-transparent px-2 pt-4 text-gray-900 focus:outline-none @[480px]:px-3 dark:text-white"
                style={{ resize: 'none' }}
                value={value}
                onChange={(e) => {
                  // Set flag to prevent circular update from onTranscriptChange
                  isManualEditRef.current = true
                  setValue(e.target.value)
                  // Also update the STT component's transcript state for when recording resumes
                  sttRef.current?.setTranscript(e.target.value, e.target.selectionStart ?? undefined)
                  // Reset flag after the update cycle completes
                  requestAnimationFrame(() => {
                    isManualEditRef.current = false
                  })
                }}
                onSelect={(e) => {
                  // Track caret position when user clicks/selects in textarea
                  const target = e.target as HTMLTextAreaElement
                  sttRef.current?.setTranscript(target.value, target.selectionStart ?? undefined)
                }}
                onClick={(e) => {
                  // Also track on click for caret position updates
                  const target = e.target as HTMLTextAreaElement
                  sttRef.current?.setTranscript(target.value, target.selectionStart ?? undefined)
                }}
                onKeyDown={onKeyDown}
                rows={1}
                onCompositionStart={() => setIsComposing(true)}
                onCompositionEnd={() => setIsComposing(false)}
              />
            </div>

            {/* Bottom action bar */}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-2 @[480px]:p-2">
              {/* Left: Change mode button */}
              <button
                type="button"
                aria-label="Change mode"
                onClick={onOpenChangeMode}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-900 shadow-sm transition-colors hover:bg-gray-100 dark:border-gray-700 dark:bg-[#222] dark:text-white dark:hover:bg-gray-800"
              >
                <ListRestart className="h-5 w-5" />
              </button>

              {/* Center: Playback toggle + Mic button + Clear */}
              <div className="flex items-center gap-2">
                {/* Playback toggle */}
                <button
                  type="button"
                  onClick={togglePlayback}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                    playbackEnabled
                      ? 'bg-blue-500 text-white hover:bg-blue-600'
                      : 'bg-gray-300 text-gray-600 hover:bg-gray-400 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500'
                  }`}
                  aria-label={playbackEnabled ? 'Disable AI voice playback' : 'Enable AI voice playback'}
                >
                  {playbackEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>

                {/* Mic button */}
                <STTButtonWS status={status} onClick={toggleRecording} />

                {/* Clear button - only show when there's text */}
                {value && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-gray-600 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                    aria-label="Clear text"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Right: Send button */}
              <button
                type="submit"
                aria-label="Send"
                disabled={!canSend}
                className={`flex h-10 w-10 items-center justify-center rounded-full transition-opacity ${
                  canSend
                    ? 'bg-slate-800 text-white hover:bg-slate-700 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-300'
                    : 'cursor-not-allowed bg-slate-800/60 text-white/70 opacity-50 dark:bg-slate-200/60 dark:text-slate-900/70'
                }`}
              >
                <ArrowUp className="h-5 w-5" />
              </button>
            </div>

            {/* SpokenResponsePlayer - only render when playback is enabled */}
            {playbackEnabled && (
              <SpokenResponsePlayer agentId={agentId} ref={spokenRef} onPlayingChange={() => {}} />
            )}
          </div>
        )}
      </SpeechToTextV2>
    </form>
  )
}
