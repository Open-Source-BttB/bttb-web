'use client'

import AudioVisualizerIcon from '@/components/chat/voice/AudioVisualizerIcon'
import SpeechToTextV2, { SpeechToTextV2Handle } from '@/components/chat/voice/SpeechToTextV2'
import SpokenResponsePlayer, { SpokenResponsePlayerHandle } from '@/components/chat/voice/SpokenResponsePlayer'
import VoiceSession, { VoiceSessionState } from '@/components/chat/voice/VoiceSession'
import { InfoModal } from '@/components/ui'
import { useAuth } from '@/hooks'
import { STTConnectionStatus } from '@/hooks/use-speech-to-text-ws'
import { PublicTrialLimitError } from '@/lib/api/public.api'
import { UserAPI } from '@/lib/api/user.api'
import {
	getPublicTrialBooleanPreference,
	setPublicTrialBooleanPreference,
} from '@/lib/user/public-trial-preferences'
import { getBooleanPreference } from '@/lib/user/preferences'
import useConversationStore from '@/stores/useConversationStore'
import { MicrophoneIcon, PaperAirplaneIcon } from '@heroicons/react/24/solid'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BaseModeProps } from '../types'

type XAiModeProps = BaseModeProps & {
  startInConversationMode?: boolean
  startReadToMeEnabled?: boolean
  isPublicChat?: boolean
  onTrialLimitReached?: (error: PublicTrialLimitError) => void
  publicTrialLimitMessage?: string | null
}

interface MicVisualState {
  status: STTConnectionStatus
  disabled: boolean
}

const envConversationDefault =
  typeof process !== 'undefined' && process?.env?.NEXT_PUBLIC_CHAT_CONVERSATION_DEFAULT === 'on'

const preferenceKeys = {
  mobileMicHintDismissed: 'mobile_mic_hint_dismissed',
  listenHintDismissed: 'listen_hint_dismissed',
  conversationHintDismissed: 'conversation_hint_dismissed',
}

const hintCooldownMs = 15000

function isMobileDevice() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false
  const isMobileUA = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  const coarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches
  return Boolean(isMobileUA || coarsePointer || window.innerWidth < 768)
}

export default function XAiMode({
  conversationId,
  agentId,
  onSendText,
  appendToUserMessages,
  saveVoiceChatMessage,
  onOpenChangeMode,
  startInConversationMode,
  startReadToMeEnabled,
  isPublicChat,
  onTrialLimitReached,
  publicTrialLimitMessage,
}: XAiModeProps) {
  const { user } = useAuth()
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
  const [showMobileMicModal, setShowMobileMicModal] = useState(false)
  const [showListenModal, setShowListenModal] = useState(false)
  const [showConversationModal, setShowConversationModal] = useState(false)
  const [hideMobileMicHint, setHideMobileMicHint] = useState(false)
  const [hideListenHint, setHideListenHint] = useState(false)
  const [hideConversationHint, setHideConversationHint] = useState(false)
  const [mobileMicOptOut, setMobileMicOptOut] = useState(false)
  const [listenOptOut, setListenOptOut] = useState(false)
  const [conversationOptOut, setConversationOptOut] = useState(false)
  const lastMobileMicHintRef = useRef(0)
  const lastListenHintRef = useRef(0)
  const lastConversationHintRef = useRef(0)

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

  useEffect(() => {
    if (isPublicChat) {
      setHideMobileMicHint(
        getPublicTrialBooleanPreference(preferenceKeys.mobileMicHintDismissed, false),
      )
      setHideListenHint(
        getPublicTrialBooleanPreference(preferenceKeys.listenHintDismissed, false),
      )
      setHideConversationHint(
        getPublicTrialBooleanPreference(preferenceKeys.conversationHintDismissed, false),
      )
      return
    }
    const prefsSource = user ?? undefined
    setHideMobileMicHint(Boolean(getBooleanPreference(prefsSource, preferenceKeys.mobileMicHintDismissed, false)))
    setHideListenHint(Boolean(getBooleanPreference(prefsSource, preferenceKeys.listenHintDismissed, false)))
    setHideConversationHint(Boolean(getBooleanPreference(prefsSource, preferenceKeys.conversationHintDismissed, false)))
  }, [user, isPublicChat])

  const persistHintDismissed = useCallback(
    async (key: string) => {
      if (isPublicChat) {
        setPublicTrialBooleanPreference(key, true)
        return
      }
      try {
        await UserAPI.upsertUserPreference(key, true)
      } catch (error) {
        console.error('Failed to save hint preference:', error)
      }
    },
    [isPublicChat],
  )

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

  const notifyPublicTrialLimit = useCallback(() => {
    if (!publicTrialLimitMessage) return false
    onTrialLimitReached?.(
      new PublicTrialLimitError({
        message: publicTrialLimitMessage,
        limit: 'exchanges',
      }),
    )
    return true
  }, [publicTrialLimitMessage, onTrialLimitReached])

  const handleRealtimeTrialLimit = useCallback(
    (error: PublicTrialLimitError) => {
      setReadToMeEnabled(false)
      sttRef.current?.stopRecording()
      setVoiceSessionActive(false)
      setConversationState(VoiceSessionState.Idle)
      onTrialLimitReached?.(error)
    },
    [onTrialLimitReached]
  )

  const handleToggleConversation = useCallback(() => {
    console.log('handleToggleConversation', conversationState)

    if (conversationState === VoiceSessionState.Starting) return

    if (conversationState === VoiceSessionState.Active) {
      setReadToMeEnabled(false)
      sttRef.current?.stopRecording()
      sttRef.current?.clearTranscript()
      setValue('')
      setVoiceSessionActive(false)
      setConversationState(VoiceSessionState.Idle)
    } else {
      if (isPublicChat && publicTrialLimitMessage) {
        notifyPublicTrialLimit()
        return
      }
      setMicError(null)
      setVoiceSessionActive(true)
    }
  }, [conversationState, isPublicChat, publicTrialLimitMessage, notifyPublicTrialLimit])

  const handleConversationClick = useCallback(() => {
    if (conversationState === VoiceSessionState.Starting) return
    if (isPublicChat && publicTrialLimitMessage) {
      notifyPublicTrialLimit()
      return
    }
    if (conversationState === VoiceSessionState.Active) {
      handleToggleConversation()
      return
    }
    if (!hideConversationHint) {
      if (showConversationModal) return
      const now = Date.now()
      if (now - lastConversationHintRef.current < hintCooldownMs) {
        handleToggleConversation()
        return
      }
      lastConversationHintRef.current = now
      setShowConversationModal(true)
      return
    }
    handleToggleConversation()
  }, [
    conversationState,
    handleToggleConversation,
    hideConversationHint,
    showConversationModal,
    isPublicChat,
    publicTrialLimitMessage,
    notifyPublicTrialLimit,
  ])

  const handleToggleReadToMe = useCallback(() => {
    if (readToMeDisabled) return
    setReadToMeEnabled((prev) => {
      if (prev) {
        spokenRef.current?.stopSpeaking()
      }
      return !prev
    })
  }, [readToMeDisabled])

  const handleTextareaClick = useCallback(() => {
    // if (!isMobileDevice()) return
    if (hideMobileMicHint) return
    if (showMobileMicModal) return
    const now = Date.now()
    if (now - lastMobileMicHintRef.current < hintCooldownMs) return
    lastMobileMicHintRef.current = now
    setShowMobileMicModal(true)
  }, [hideMobileMicHint, showMobileMicModal])

  const handleReadToMeClick = useCallback(() => {
    if (readToMeDisabled) return
    if (readToMeEnabled) {
      handleToggleReadToMe()
      return
    }
    if (!hideListenHint) {
      if (showListenModal) return
      const now = Date.now()
      if (now - lastListenHintRef.current < hintCooldownMs) {
        handleToggleReadToMe()
        return
      }
      lastListenHintRef.current = now
      setShowListenModal(true)
      return
    }
    handleToggleReadToMe()
  }, [readToMeDisabled, readToMeEnabled, hideListenHint, handleToggleReadToMe, showListenModal])

  const handleCloseMobileMicModal = useCallback(async () => {
    if (mobileMicOptOut) {
      setHideMobileMicHint(true)
      await persistHintDismissed(preferenceKeys.mobileMicHintDismissed)
    }
    setShowMobileMicModal(false)
    setMobileMicOptOut(false)
  }, [mobileMicOptOut, persistHintDismissed])

  const handleCloseListenModal = useCallback(async () => {
    lastListenHintRef.current = Date.now()
    if (listenOptOut) {
      setHideListenHint(true)
      await persistHintDismissed(preferenceKeys.listenHintDismissed)
    }
    setShowListenModal(false)
    setListenOptOut(false)
  }, [listenOptOut, persistHintDismissed])

  const handleCloseConversationModal = useCallback(async () => {
    lastConversationHintRef.current = Date.now()
    if (conversationOptOut) {
      setHideConversationHint(true)
      await persistHintDismissed(preferenceKeys.conversationHintDismissed)
    }
    setShowConversationModal(false)
    setConversationOptOut(false)
  }, [conversationOptOut, persistHintDismissed])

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
                  onClick={handleTextareaClick}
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

            <div className="absolute inset-x-0 bottom-0 flex flex-nowrap items-center justify-between gap-3 px-2 pb-2">
              <ConversationButton state={conversationState} onClick={handleConversationClick} />

              <div className="relative flex flex-nowrap items-center gap-5">
                {/* Connecting Ribbon Bar */}
                <div
                  className={`absolute top-1/2 right-4 left-4 h-6 -translate-y-1/2 rounded-full ${
                    conversationActive
                      ? 'bg-gray-100 opacity-60 dark:bg-slate-800' // gray & disabled-like when active
                      : 'bg-blue-50 dark:bg-blue-900/20'
                  } `}
                  aria-hidden="true"
                />

                <ReadToMeButton active={readToMeEnabled} disabled={readToMeDisabled} onClick={handleReadToMeClick} />

                {/* <MicButton
                  state={micVisualState}
                  onClick={() => {
                    if (voiceSessionActive) return
                    if (micStatus === 'connecting' || micStatus === 'connected') return
                    setMicError(null)
                    toggleRecording()
                  }}
                /> */}

                <SendButton canSend={canSend} />
              </div>
            </div>

            {readToMeEnabled && (
              <SpokenResponsePlayer
                agentId={agentId}
                isPublicChat={isPublicChat}
                ref={spokenRef}
                onPlayingChange={() => {}}
              />
            )}

            {voiceSessionActive && (
              <div className="sr-only">
                <VoiceSession
                  key={`conversation-${conversationId}`}
                  verbose={false}
                  autoStartSession
                  conversationId={conversationId}
                  agentId={agentId}
                  isPublicChat={isPublicChat}
                  appendToUserMessages={appendToUserMessages}
                  saveVoiceChatMessage={saveVoiceChatMessage}
                  onSessionState={setConversationState}
                  onTrialLimitReached={handleRealtimeTrialLimit}
                />
              </div>
            )}

            {micError && <p className="px-2 pb-4 text-xs text-amber-600 dark:text-amber-400">{micError}</p>}

            <InfoModal
              isOpen={showMobileMicModal}
              title="Use your phone's mic"
              description="Did you know you can use your device microphone to talk and get your messages written automatically while you drive?"
              checkboxLabel="Do not show me this again"
              confirmText="Got it"
              optOutChecked={mobileMicOptOut}
              onOptOutChange={setMobileMicOptOut}
              onClose={handleCloseMobileMicModal}
            />

            <InfoModal
              isOpen={showListenModal}
              title="What LISTEN does"
              description="You can use LISTEN to get the assistant to read its messages to you. Great on walks and driving!"
              checkboxLabel="Do not show me this again"
              confirmText="Enable LISTEN"
              optOutChecked={listenOptOut}
              onOptOutChange={setListenOptOut}
              onConfirm={handleToggleReadToMe}
              onClose={handleCloseListenModal}
            />

            <InfoModal
              isOpen={showConversationModal}
              title="Enable Conversation Mode"
              description="Conversation mode allows you have a discussion with the assistant, both of you taking. You can still see the messages in the chat also."
              checkboxLabel="Do not show me this again"
              confirmText="Enable"
              optOutChecked={conversationOptOut}
              onOptOutChange={setConversationOptOut}
              onConfirm={handleToggleConversation}
              onClose={handleCloseConversationModal}
            />
          </div>
        )}
      </SpeechToTextV2>
    </form>
  )
}

function ConversationButton({ state, onClick }: { state: VoiceSessionState; onClick: () => void }) {
  const isConnecting = state === VoiceSessionState.Starting
  const isActive = state === VoiceSessionState.Active

  // Circular icon button - always visible
  const iconBase =
    'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-1 ring-2 transition-all duration-200'
  const iconIdle =
    'border-blue-500 ring-blue-400 bg-white text-blue-500 hover:bg-blue-50 dark:border-blue-400 dark:ring-blue-400 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-slate-800'
  const iconActive =
    'border-blue-800 ring-blue-700 bg-blue-800 text-white hover:bg-blue-700 dark:border-blue-700 dark:ring-blue-600 dark:bg-blue-700 dark:text-white dark:hover:bg-blue-600'
  const iconDisabled =
    'cursor-wait border-gray-300 ring-gray-400 bg-gray-50 text-gray-400 dark:border-gray-600 dark:ring-gray-600 dark:bg-gray-800 dark:text-gray-500'

  return (
    <button
      type="button"
      disabled={isConnecting}
      onClick={onClick}
      className={`${iconBase} ${isConnecting ? iconDisabled : isActive ? iconActive : iconIdle}`}
      aria-label={
        isConnecting ? 'Conversation mode connecting' : isActive ? 'Conversation mode on' : 'Enable conversation mode'
      }
    >
      <AudioVisualizerIcon isConnecting={isConnecting} isActive={isActive} variant="xai-mode" />
    </button>
  )
}

function ReadToMeButton({ active, disabled, onClick }: { active: boolean; disabled: boolean; onClick: () => void }) {
  const base =
    'relative z-10 flex h-7 w-[70px] min-w-[70px] max-w-[70px] items-center justify-center rounded-full border-1 ring-2 px-0 text-xs font-semibold uppercase tracking-wider transition-all duration-200'
  const activeCls =
    'border-blue-800 ring-blue-700 bg-blue-800 text-white hover:bg-blue-700 dark:border-blue-700 dark:ring-blue-600 dark:bg-blue-700 dark:text-white dark:hover:bg-blue-600'
  const idleCls =
    'border-blue-500 ring-blue-400 bg-white text-blue-500 hover:bg-blue-50 dark:border-blue-400 dark:ring-blue-400 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-slate-800'
  const disabledCls =
    'cursor-not-allowed border-gray-300 ring-gray-400 bg-gray-50 text-gray-400 dark:border-gray-600 dark:ring-gray-600 dark:bg-gray-800 dark:text-gray-500'

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${disabled ? disabledCls : active ? activeCls : idleCls}`}
      aria-label={active ? 'Audio on' : 'Enable audio playback'}
    >
      LISTEN
    </button>
  )
}

function MicButton({ state, onClick }: { state: MicVisualState; onClick: () => void }) {
  const isRecording = state.status === 'recording'
  const isReconnecting = state.status === 'reconnecting' || state.status === 'restarting'
  const isPending = state.status === 'connecting' || state.status === 'connected'
  const isDisabled = state.disabled

  const base =
    'relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-1 ring-2 transition-all duration-200'
  const idleCls =
    'border-blue-500 ring-blue-400 bg-white text-blue-500 hover:bg-blue-50 dark:border-blue-400 dark:ring-blue-400 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-slate-800'
  const activeCls =
    'border-blue-800 ring-blue-700 bg-blue-800 text-white hover:bg-blue-700 dark:border-blue-700 dark:ring-blue-600 dark:bg-blue-700 dark:text-white dark:hover:bg-blue-600'
  const reconnectingCls =
    'border-amber-500 ring-amber-400 bg-amber-50 text-amber-600 dark:border-amber-400 dark:ring-amber-400 dark:bg-slate-800 dark:text-amber-300'
  const pendingCls =
    'cursor-wait border-blue-400 ring-blue-300 bg-blue-50 text-blue-500 dark:border-blue-500 dark:ring-blue-500 dark:bg-slate-800 dark:text-blue-400'
  const disabledCls =
    'cursor-not-allowed border-gray-300 ring-gray-400 bg-gray-50 text-gray-400 dark:border-gray-600 dark:ring-gray-600 dark:bg-gray-800 dark:text-gray-500'

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isDisabled || isPending}
      aria-busy={isPending}
      className={`${base} ${
        isDisabled
          ? disabledCls
          : isPending
            ? pendingCls
            : isReconnecting
              ? reconnectingCls
              : isRecording
                ? activeCls
                : idleCls
      }`}
      aria-label={
        isDisabled
          ? 'Microphone disabled'
          : isPending
            ? 'Microphone permission pending'
            : isReconnecting
              ? 'Microphone reconnecting'
              : isRecording
                ? 'Recording - click to stop'
                : 'Click to start recording'
      }
    >
      {isPending && (
        <span
          className="absolute h-11 w-11 animate-spin rounded-full border-2 border-blue-500 border-t-transparent dark:border-blue-300 dark:border-t-transparent"
          aria-hidden="true"
        />
      )}
      {isReconnecting && (
        <span
          className="absolute h-11 w-11 animate-spin rounded-full border-2 border-amber-500 border-t-transparent dark:border-amber-300 dark:border-t-transparent"
          aria-hidden="true"
        />
      )}
      <MicrophoneIcon className={`h-6 w-6 ${isPending ? 'opacity-70' : ''}`} />
    </button>
  )
}

function SendButton({ canSend }: { canSend: boolean }) {
  const base =
    'relative z-10 flex h-7 shrink-0 items-center justify-center rounded-full border-1 ring-2 px-5 text-xs font-semibold uppercase tracking-wider transition-all duration-200 w-[70px] min-w-[70px] max-w-[70px]'
  const activeCls =
    'border-blue-800 ring-blue-700 bg-blue-800 text-white hover:bg-blue-700 dark:border-blue-700 dark:ring-blue-600 dark:bg-blue-700 dark:text-white dark:hover:bg-blue-600'
  const disabledCls =
    'cursor-not-allowed border-gray-300 ring-gray-400 bg-gray-50 text-gray-400 dark:border-gray-600 dark:ring-gray-600 dark:bg-gray-800 dark:text-gray-500'

  return (
    <button
      type="submit"
      aria-label="Send message"
      disabled={!canSend}
      className={`${base} ${canSend ? activeCls : disabledCls}`}
    >
      SEND
    </button>
  )
}
