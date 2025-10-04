'use client'

import SpeechToText from '@/components/chat/voice/SpeechToText'
import VoiceSession, { VoiceSessionState } from '@/components/chat/voice/VoiceSession'
import { ArrowUp, ListRestart, Loader2, Mic, MicOff, Radio, Volume2, VolumeX, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BaseModeProps } from '../types'

export default function MultiMode({
  conversationId,
  agentId,
  onSendText,
  appendToUserMessages,
  saveVoiceChatMessage,
  assistantMessage,
  setAssistantMessage,
  onOpenChangeMode,
}: BaseModeProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const [voiceSessionState, setVoiceSessionState] = useState<VoiceSessionState>(VoiceSessionState.Idle)

  // Auto-grow up to a viewport-based max height (mirrors TextMode)
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const viewportMax = Math.max(Math.min(window.innerHeight * 0.25, 200), 80)
    el.style.maxHeight = `${viewportMax}px`
    el.style.height = `${Math.min(el.scrollHeight, viewportMax)}px`
  }, [value])

  const canSend = value.trim().length > 0

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      const message = value.trim()
      if (!message) return
      setValue('')
      await onSendText(message)
    },
    [value, onSendText]
  )

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (canSend) handleSubmit(e as unknown as React.FormEvent)
    }
  }

  console.log('voiceSessionState', voiceSessionState)
  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative w-full overflow-hidden rounded-3xl bg-white px-2 pb-14 shadow-sm ring-1 ring-gray-200 @[480px]:px-3 dark:bg-[#303030] dark:ring-gray-700">
        {/* Text input always visible */}
        {voiceSessionState === VoiceSessionState.Idle && (
          <div className="relative z-10">
            <textarea
              ref={textareaRef}
              dir="auto"
              aria-label="Message input"
              placeholder="Type a message"
              className="mb-3 w-full bg-transparent px-2 pt-4 text-gray-900 focus:outline-none @[480px]:px-3 dark:text-white"
              style={{ resize: 'none' }}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
            />
          </div>
        )}

        {/* Bottom action bar */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-2 @[480px]:p-2">
          {/* Change button on far left */}

          <button
            type="button"
            aria-label="Change mode"
            onClick={onOpenChangeMode}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-900 shadow-sm transition-colors hover:bg-gray-100 dark:border-gray-700 dark:bg-[#222] dark:text-white dark:hover:bg-gray-800"
          >
            <ListRestart className="h-5 w-5" />
          </button>

          {/* Center-left: Push-To-Talk cluster (volume toggle + mic button) */}
          {voiceSessionState === VoiceSessionState.Idle && (
            <div className="flex items-center gap-2">
              <SpeechToText
                conversationId={conversationId}
                agentId={agentId}
                toggleRecording={() => {}}
                onTranscriptionComplete={(transcription) => {
                  if (transcription?.trim()) onSendText(transcription.trim())
                }}
                aiResponse={assistantMessage || undefined}
                onAiResponseProcessed={() => {}}
                isSoundEnabled={false}
              >
                {({
                  isRecording,
                  isProcessing,
                  isHoldMode,
                  isPlayingResponse,
                  audioLevel,
                  onMouseDown,
                  onMouseUp,
                  onClick,
                  onTouchStart,
                  onTouchEnd,
                  cancelRecording,
                  toggleSound,
                  isSoundEnabled,
                }) => {
                  // Colors: ready (green), recording (red), hold (blue w/ pulse), processing (blue)
                  const micBgClass = isProcessing
                    ? 'bg-blue-500 hover:bg-blue-600'
                    : isRecording
                      ? isHoldMode
                        ? 'bg-blue-500 hover:bg-blue-600 animate-pulse'
                        : 'bg-red-600 hover:bg-red-700'
                      : 'bg-green-500 hover:bg-green-600'

                  return (
                    <div className="flex items-center gap-2">
                      {/* Volume toggle to left of mic */}
                      <button
                        type="button"
                        onClick={toggleSound}
                        className={`flex h-6 w-6 items-center justify-center rounded-full ${
                          isSoundEnabled
                            ? 'bg-blue-500 text-white hover:bg-blue-600'
                            : 'bg-gray-500 text-white hover:bg-gray-600'
                        }`}
                        aria-label={isSoundEnabled ? 'AI speak-back on' : 'AI speak-back off'}
                      >
                        {isSoundEnabled ? (
                          <>
                            <style>{`@keyframes mmVolumePulse{0%{transform:scale(1);opacity:1}50%{transform:scale(1.25);opacity:.9}100%{transform:scale(1);opacity:1}}`}</style>
                            <Volume2
                              className="h-3 w-3"
                              style={{
                                animation: isPlayingResponse
                                  ? 'mmVolumePulse 1s cubic-bezier(0.4,0,0.2,1) infinite'
                                  : undefined,
                                transition: 'transform .2s',
                              }}
                            />
                          </>
                        ) : (
                          <VolumeX className="h-3 w-3" />
                        )}
                      </button>

                      {/* Mic button (icon-only PTT) */}
                      <button
                        type="button"
                        onMouseDown={onMouseDown}
                        onMouseUp={onMouseUp}
                        onClick={onClick}
                        onTouchStart={onTouchStart}
                        onTouchEnd={onTouchEnd}
                        disabled={isProcessing}
                        className={`flex h-14 w-14 items-center justify-center rounded-full text-white ${micBgClass} relative select-none`}
                        aria-label={
                          isProcessing
                            ? 'Processing'
                            : isRecording
                              ? isHoldMode
                                ? 'Hold to talk'
                                : 'Recording'
                              : 'Push to talk'
                        }
                      >
                        {isProcessing ? (
                          <Loader2 className="h-7 w-7 animate-spin" />
                        ) : (
                          <>
                            <style>{`@keyframes mmMicPulse{0%{transform:scale(1)}50%{transform:scale(1.15)}100%{transform:scale(1)}}`}</style>
                            <span
                              className="inline-flex"
                              style={{
                                animation: isRecording ? 'mmMicPulse 0.9s ease-in-out infinite' : undefined,
                                transformOrigin: 'center',
                              }}
                            >
                              {isRecording || isHoldMode ? <Radio className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
                            </span>
                          </>
                        )}
                      </button>

                      {/* Cancel recording */}
                      {!isHoldMode && isRecording && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            cancelRecording()
                          }}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-700"
                          aria-label="Cancel recording"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  )
                }}
              </SpeechToText>
            </div>
          )}

          {voiceSessionState === VoiceSessionState.Starting && (
            <div className="flex items-center text-sm">Connecting...</div>
          )}

          {/* Right side: Send when text, else AudioVisualizerIcon to start conversation */}
          <div className="flex items-center">
            {canSend ? (
              <button
                type="submit"
                aria-label="Send"
                disabled={!canSend}
                className={`flex h-10 w-10 items-center justify-center rounded-full transition-opacity ${
                  canSend ? 'bg-slate-800 text-white' : 'cursor-not-allowed bg-slate-800/60 text-white/70 opacity-50'
                }`}
              >
                <ArrowUp />
              </button>
            ) : (
              <VoiceSession
                verbose={false}
                autoStartSession={false}
                conversationId={conversationId}
                agentId={agentId}
                appendToUserMessages={appendToUserMessages}
                saveVoiceChatMessage={saveVoiceChatMessage}
                onSessionState={(state) => {
                  setVoiceSessionState(state)
                  if (state === VoiceSessionState.Ended) {
                    setAssistantMessage?.(null)
                  }
                }}
              />
            )}
          </div>
        </div>
      </div>
    </form>
  )
}
