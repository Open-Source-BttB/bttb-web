'use client'

import type { PublicTrialLimitError } from '@/lib/api/public.api'
import { useCallback, useEffect, useRef, useState } from 'react'
import AudioVisualizerIcon from './AudioVisualizerIcon'
import VoiceChat from './VoiceChat'

export enum VoiceSessionState {
  Idle = 'idle',
  Starting = 'starting',
  Active = 'active',
  Ended = 'ended',
}

interface VoiceSessionProps {
  verbose?: boolean
  conversationId: string
  agentId: string
  autoStartSession: boolean
  appendToUserMessages?: (text: string) => void
  saveVoiceChatMessage?: (text: string, role: 'user' | 'assistant') => void
  onSessionState?: (state: VoiceSessionState) => void
  isPublicChat?: boolean
  onTrialLimitReached?: (error: PublicTrialLimitError) => void
}
export default function VoiceSession({
  verbose = true,
  conversationId,
  agentId,
  autoStartSession,
  appendToUserMessages,
  saveVoiceChatMessage,
  onSessionState,
  isPublicChat,
  onTrialLimitReached,
}: VoiceSessionProps) {
  const [activateConversation, setActivateConversation] = useState(autoStartSession)
  const [voiceChatState, setVoiceChatState] = useState<VoiceSessionState>(VoiceSessionState.Idle)
  const inputTranscriptionRef = useRef<string>('')

  const onInputTranscription = useCallback(
    (text: string) => {
      inputTranscriptionRef.current += `${text}`
      if (appendToUserMessages) appendToUserMessages(inputTranscriptionRef.current)
    },
    [appendToUserMessages]
  )

  const onInputTranscriptionDone = useCallback(() => {
    const text = inputTranscriptionRef.current.trim()
    if (text.length > 0) {
      inputTranscriptionRef.current = ''
      if (saveVoiceChatMessage) saveVoiceChatMessage(text, 'user')
    }
  }, [saveVoiceChatMessage])

  const onOutputTranscription = useCallback((_text: string) => {
    // ignore partials; persist on done
  }, [])

  const onOutputTranscriptionDone = useCallback(
    (text: string) => {
      if (saveVoiceChatMessage) saveVoiceChatMessage(text, 'assistant')
    },
    [saveVoiceChatMessage]
  )

  useEffect(() => {
    if (voiceChatState === VoiceSessionState.Active) {
      setActivateConversation(true)
    } else if (voiceChatState === VoiceSessionState.Ended) {
      setActivateConversation(false)
      setTimeout(() => {
        setVoiceChatState(VoiceSessionState.Idle)
      }, 500)
    }

    onSessionState?.(voiceChatState)
  }, [voiceChatState])

  return (
    <>
      {voiceChatState !== VoiceSessionState.Active && (
        <button
          type="button"
          onClick={() => setActivateConversation(true)}
          className={` ${
            verbose ? 'flex h-10 min-w-32 items-center gap-2 rounded-full bg-slate-800 px-3.5 text-sm text-white' : ''
          }`}
        >
          <AudioVisualizerIcon isConnecting={voiceChatState === VoiceSessionState.Starting} />
          {verbose && <span> {voiceChatState === VoiceSessionState.Starting ? 'Connecting...' : 'Start Session'}</span>}
        </button>
      )}

      {activateConversation && (
        <VoiceChat
          verbose={verbose}
          conversationId={conversationId}
          isPublicChat={isPublicChat}
          onTrialLimitReached={onTrialLimitReached}
          onInputTranscription={onInputTranscription}
          onInputTranscriptionDone={onInputTranscriptionDone}
          onOutputTranscription={onOutputTranscription}
          onOutputTranscriptionDone={onOutputTranscriptionDone}
          onSessionStarting={() => setVoiceChatState(VoiceSessionState.Starting)}
          onSessionActive={() => setVoiceChatState(VoiceSessionState.Active)}
          onSessionEnded={(manuallyStopped) => {
            setVoiceChatState(VoiceSessionState.Ended)
            if (manuallyStopped) {
              setActivateConversation(false)
            }
          }}
          // this is a separate autoStartSession because it is used for the conversation mode
          // and it is forced to true
          autoStartSession={true}
        />
      )}
    </>
  )
}
