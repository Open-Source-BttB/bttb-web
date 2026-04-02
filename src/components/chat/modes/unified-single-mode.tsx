'use client'

import AudioVisualizerIcon from '@/components/chat/voice/AudioVisualizerIcon'
import SpeechToTextV2, { SpeechToTextV2Handle } from '@/components/chat/voice/SpeechToTextV2'
import SpokenResponsePlayer, { SpokenResponsePlayerHandle } from '@/components/chat/voice/SpokenResponsePlayer'
import VoiceSession, { VoiceSessionState } from '@/components/chat/voice/VoiceSession'
import { STTConnectionStatus } from '@/hooks/use-speech-to-text-ws'
import useConversationStore from '@/stores/useConversationStore'
import { MicrophoneIcon, PaperAirplaneIcon } from '@heroicons/react/24/solid'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BaseModeProps } from '../types'
import { useRealtime } from '../voice/use-realtime'

type UnifiedSingleModeProps = BaseModeProps & {
  startInConversationMode?: boolean
  startReadToMeEnabled?: boolean
}

interface MicVisualState {
  status: STTConnectionStatus
  disabled: boolean
}

const envConversationDefault =
  typeof process !== 'undefined' && process?.env?.NEXT_PUBLIC_CHAT_CONVERSATION_DEFAULT === 'on'

export default function UnifiedSingleMode({
  conversationId,
  agentId,
  onSendText,
  appendToUserMessages,
  saveVoiceChatMessage,
  onOpenChangeMode,
  startInConversationMode,
  startReadToMeEnabled,
}: UnifiedSingleModeProps) {
  const [value, setValue] = useState('')
  const [isComposing, setIsComposing] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const sttRef = useRef<SpeechToTextV2Handle | null>(null)
  const spokenRef = useRef<SpokenResponsePlayerHandle | null>(null)
  const isManualEditRef = useRef(false)
  const isClearingRef = useRef(false)

  const [voiceSessionActive, setVoiceSessionActive] = useState(
    startInConversationMode ?? envConversationDefault ?? false
  )
  const [conversationState, setConversationState] = useState<VoiceSessionState>(VoiceSessionState.Idle)
  const [readToMeEnabled, setReadToMeEnabled] = useState(startReadToMeEnabled ?? false)
  const [micStatus, setMicStatus] = useState<STTConnectionStatus>('idle')
  const [micError, setMicError] = useState<string | null>(null)

  const { setSpokenPlayerRef, setSpeakBackEnabled, composerPrefillText, composerPrefillToken, clearComposerPrefill } =
    useConversationStore()

  useEffect(() => {
    setSpokenPlayerRef(spokenRef as unknown as React.RefObject<SpokenResponsePlayerHandle>)
    return () => setSpokenPlayerRef(null)
  }, [setSpokenPlayerRef])

  const conversationActive = useMemo(() => {
    return conversationState === VoiceSessionState.Active
  }, [conversationState])

  useEffect(() => {
    const shouldSpeakBack = readToMeEnabled && !conversationActive
    setSpeakBackEnabled(shouldSpeakBack)
    if (!shouldSpeakBack) {
      spokenRef.current?.stopSpeaking?.()
    }
  }, [readToMeEnabled, conversationActive, setSpeakBackEnabled])

  useEffect(() => {
    if (!composerPrefillToken || !composerPrefillText) return
    setValue(composerPrefillText)
    sttRef.current?.setTranscript(composerPrefillText)
    clearComposerPrefill()
    requestAnimationFrame(() => {
      textareaRef.current?.focus()
    })
  }, [composerPrefillText, composerPrefillToken, clearComposerPrefill])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const viewportMax = Math.max(Math.min(window.innerHeight * 0.25, 200), 80)
    el.style.maxHeight = `${viewportMax}px`
    el.style.height = `${Math.min(el.scrollHeight, viewportMax)}px`
  }, [value])

  const canSend = useMemo(() => {
    return value.trim().length > 0 && !conversationActive
  }, [value, conversationActive])

  const micVisualState: MicVisualState = useMemo(
    () => ({
      status: micStatus,
      disabled: conversationActive,
    }),
    [micStatus, conversationActive]
  )

  const readToMeDisabled = conversationActive

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault()
      if (conversationActive) return
      const message = value.trim()
      if (!message) return

      if (sttRef.current?.isRecording) {
        sttRef.current.stopRecording()
      }

      isClearingRef.current = true
      setValue('')
      sttRef.current?.clearTranscript()
      requestAnimationFrame(() => {
        isClearingRef.current = false
      })
      await onSendText(message)
    },
    [value, onSendText, conversationActive]
  )

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === 'Enter' && !event.shiftKey && !isComposing) {
        event.preventDefault()
        if (canSend) handleSubmit(event as unknown as React.FormEvent)
      }
    },
    [canSend, isComposing, handleSubmit]
  )

  const handleToggleConversation = useCallback(() => {


    if (conversationState === VoiceSessionState.Starting) return

    if (conversationState === VoiceSessionState.Active) {
      setReadToMeEnabled(false)
      sttRef.current?.stopRecording()
      sttRef.current?.clearTranscript()
      setValue('')
      setVoiceSessionActive(false)
      setConversationState(VoiceSessionState.Idle)
    } else {
      setMicError(null)
      setVoiceSessionActive(true)
    }
  }, [conversationState])

  const handleToggleReadToMe = useCallback(() => {
    if (readToMeDisabled) return
    setReadToMeEnabled((prev) => {
      if (prev) {
        spokenRef.current?.stopSpeaking()
      }
      return !prev
    })
  }, [readToMeDisabled])

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <SpeechToTextV2
        ref={sttRef}
        onTranscriptChange={(text, caretPosition) => {
          if (conversationActive) return
          if (isManualEditRef.current) return
          if (isClearingRef.current) return
          setValue(text)
          if (typeof caretPosition === 'number') {
            requestAnimationFrame(() => {
              const textarea = textareaRef.current
              if (textarea) {
                textarea.selectionStart = caretPosition
                textarea.selectionEnd = caretPosition
              }
            })
          }
        }}
        onError={(msg) => {
          setMicError(msg)
        }}
        onStatusChange={(status) => {
          setMicStatus(status)
          if (status === 'recording') {
            setMicError(null)
          }
        }}
      >
        {({ status, toggleRecording, handleTextareaChange, handleTextareaSelect }) => (
          <div className="relative w-full overflow-hidden rounded-3xl border border-gray-200 bg-white px-3 pb-16 shadow-sm ring-1 ring-gray-200 dark:border-slate-700 dark:bg-slate-900 dark:ring-slate-700">
            {!voiceSessionActive && (
              <div className="relative z-10">
                <textarea
                  ref={textareaRef}
                  dir="auto"
                  aria-label="Message input"
                  placeholder="Type here and/or talk using the microphone below/right to start communicating…"
                  className="mb-3 w-full bg-transparent px-1 pt-4 text-slate-900 focus:outline-none sm:px-2 dark:text-slate-100"
                  style={{ resize: 'none' }}
                  value={value}
                  disabled={conversationActive}
                  onChange={(event) => {
                    isManualEditRef.current = true
                    setValue(event.target.value)
                    handleTextareaChange(event)
                    sttRef.current?.setTranscript(event.target.value, event.target.selectionStart ?? undefined)
                    requestAnimationFrame(() => {
                      isManualEditRef.current = false
                    })
                  }}
                  onKeyDown={onKeyDown}
                  rows={1}
                  onCompositionStart={() => setIsComposing(true)}
                  onCompositionEnd={() => setIsComposing(false)}
                  onSelect={(event) => {
                    handleTextareaSelect(event)
                    const target = event.target as HTMLTextAreaElement
                    sttRef.current?.setTranscript(target.value, target.selectionStart ?? undefined)
                  }}
                />
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 flex flex-nowrap items-center justify-between gap-2 px-2 pb-2">
              <ConversationButton state={conversationState} onClick={handleToggleConversation} />

              <div className="flex flex-nowrap items-center gap-2">
                <ReadToMeButton active={readToMeEnabled} disabled={readToMeDisabled} onClick={handleToggleReadToMe} />

                <MicButton
                  state={micVisualState}
                  onClick={() => {
                    if (voiceSessionActive) return
                    setMicError(null)
                    toggleRecording()
                  }}
                />

                <SendButton canSend={canSend} />
              </div>
            </div>

            {readToMeEnabled && (
              <SpokenResponsePlayer agentId={agentId} ref={spokenRef} onPlayingChange={() => {}} />
            )}

            {voiceSessionActive && (
              <div className="sr-only">
                <VoiceSession
                  key={`conversation-${conversationId}`}
                  verbose={false}
                  autoStartSession
                  conversationId={conversationId}
                  agentId={agentId}
                  appendToUserMessages={appendToUserMessages}
                  saveVoiceChatMessage={saveVoiceChatMessage}
                  onSessionState={setConversationState}
                />
              </div>
            )}

            {micError && <p className="px-2 pb-4 text-xs text-amber-600 dark:text-amber-400">{micError}</p>}
          </div>
        )}
      </SpeechToTextV2>
    </form>
  )
}

function ConversationButton({ state, onClick }: { state: VoiceSessionState; onClick: () => void }) {
  const isConnecting = state === VoiceSessionState.Starting
  const isActive = state === VoiceSessionState.Active
  const base =
    'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors duration-150 sm:h-11 sm:w-auto sm:min-w-[140px] sm:px-3'
  const iconTone = isConnecting ? 'opacity-100' : isActive ? 'opacity-100' : 'opacity-70'

  const buttonIdle =
    'border-gray-300 bg-transparent text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-transparent dark:text-slate-100 dark:hover:bg-slate-800'
  const buttonActive =
    'border-slate-900 bg-slate-900 text-teal-200 shadow-sm hover:bg-slate-800 dark:border-slate-100 dark:bg-slate-800 dark:text-teal-500 dark:hover:bg-slate-700'
  const buttonDisabled =
    'cursor-wait border-gray-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'

  return (
    <button
      type="button"
      disabled={isConnecting}
      onClick={onClick}
      className={`${base} ${isConnecting ? buttonDisabled : isActive ? buttonActive : buttonIdle}`}
      aria-label={
        isConnecting ? 'Conversation mode connecting' : isActive ? 'Conversation mode on' : 'Enable conversation mode'
      }
    >
      <div className="flex w-full items-center justify-center gap-2">
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-full border border-transparent ${iconTone} ${
            isActive
              ? 'bg-slate-900 text-teal-200 shadow-sm'
              : isConnecting
                ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                : 'bg-transparent text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800'
          } sm:hidden`}
        >
          <AudioVisualizerIcon isConnecting={isConnecting} isActive={isActive} />
        </span>
        <span className="hidden items-center gap-2 sm:flex">
          {(isConnecting || isActive) && <AudioVisualizerIcon isConnecting={isConnecting} isActive={isActive} />}
          <span>{isConnecting ? 'Connecting...' : isActive ? 'Conversation Mode ON' : 'Conversation Mode'}</span>
        </span>
      </div>
    </button>
  )
}

function ReadToMeButton({ active, disabled, onClick }: { active: boolean; disabled: boolean; onClick: () => void }) {
  const base =
    'flex h-11 shrink-0 items-center justify-center rounded-full border px-3 text-sm font-semibold transition-colors duration-150 sm:min-w-[120px]'
  const activeCls =
    'border-slate-900 bg-slate-900 text-teal-200 shadow-sm hover:bg-slate-800 dark:border-slate-100 dark:bg-slate-800 dark:text-teal-500 dark:hover:bg-slate-700'
  const idleCls =
    'border-gray-300 bg-transparent text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-transparent dark:text-slate-100 dark:hover:bg-slate-800'
  const disabledCls =
    'cursor-not-allowed border-gray-200 bg-transparent text-slate-400 dark:border-slate-800 dark:bg-transparent dark:text-slate-500'

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${disabled ? disabledCls : active ? activeCls : idleCls}`}
      aria-label={active ? 'Audio on' : 'Enable audio playback'}
    >
      {active ? 'Audio ON' : 'Audio OFF'}
    </button>
  )
}

function MicButton({ state, onClick }: { state: MicVisualState; onClick: () => void }) {
  const isRecording = state.status === 'recording'
  const isReconnecting = state.status === 'reconnecting' || state.status === 'restarting'
  const disabled = state.disabled

  const base =
    'relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-transparent transition-all duration-200 sm:w-12 sm:px-0'
  const idleCls = 'bg-transparent text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800'
  const activeCls =
    'border-3 border-indigo-500 bg-transparent text-indigo-600 ring-4 ring-indigo-300/70 hover:bg-indigo-50 dark:border-indigo-400 dark:text-indigo-200 dark:ring-indigo-400/60 dark:hover:bg-indigo-900/40'
  const disabledCls = 'cursor-not-allowed bg-transparent text-slate-400 dark:text-slate-500'

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${disabled ? disabledCls : isReconnecting ? activeCls : isRecording ? activeCls : idleCls}`}
      aria-label={
        disabled
          ? 'Microphone disabled'
          : isReconnecting
            ? 'Microphone reconnecting'
            : isRecording
              ? 'Recording - click to stop'
              : 'Click to start recording'
      }
    >
      {(isRecording || isReconnecting) && (
        <span className="absolute inset-0 rounded-full border border-indigo-200 bg-indigo-400/20 blur-[1px] dark:border-indigo-400/60 dark:bg-indigo-500/25" />
      )}
      {isRecording && <span className="absolute inset-[-6px] animate-ping rounded-full bg-indigo-400/20 blur-sm" />}
      {isReconnecting && (
        <span className="absolute inset-[-4px] animate-spin rounded-full border-2 border-amber-400 border-t-transparent dark:border-amber-300" />
      )}
      <MicrophoneIcon className="h-7 w-7" />
    </button>
  )
}

function SendButton({ canSend }: { canSend: boolean }) {
  const base =
    'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-transparent text-sm font-semibold transition-colors sm:w-12 sm:px-0'
  const activeCls =
    'bg-slate-900 text-white shadow-sm hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200'
  const disabledCls = 'cursor-not-allowed bg-transparent text-slate-400 dark:text-slate-500'

  return (
    <button
      type="submit"
      aria-label="Send message"
      disabled={!canSend}
      className={`${base} ${canSend ? '' : disabledCls}`}
    >
      <PaperAirplaneIcon className="h-7 w-7" />
    </button>
  )
}

