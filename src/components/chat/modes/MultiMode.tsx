'use client'

import SpeechToText from '@/components/chat/voice/SpeechToText'
import SpokenResponsePlayer from '@/components/chat/voice/SpokenResponsePlayer'
import STTButtonV1 from '@/components/chat/voice/stt-button-v1'
import VoiceSession, { VoiceSessionState } from '@/components/chat/voice/VoiceSession'
import { ArrowUp, ListRestart } from 'lucide-react'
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
              <SpeechToText conversationId={conversationId} agentId={agentId} isSoundEnabled={false}>
                {(args) => <STTButtonV1 {...args} />}
              </SpeechToText>
              <SpokenResponsePlayer text={assistantMessage ?? ''} />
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
                  // if (state === VoiceSessionState.Ended) {
                  //   setAssistantMessage?.(null)
                  // }
                }}
              />
            )}
          </div>
        </div>
      </div>
    </form>
  )
}
