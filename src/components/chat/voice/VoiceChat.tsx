'use client'

import type { PublicTrialLimitError } from '@/lib/api/public.api'
import { useEffect } from 'react'
import { ConversationMode } from '../types'
import Controls from './Controls'
import { useRealtime } from './use-realtime'

interface VoiceChatProps {
  verbose?: boolean
  conversationId: string
  onInputTranscription?: (text: string) => void
  onOutputTranscription?: (text: string) => void
  onOutputTranscriptionDone?: (text: string) => void
  onInputTranscriptionDone?: () => void
  onSessionStarting?: () => void
  onSessionActive?: () => void
  onSessionEnded?: (manuallyStopped?: boolean) => void
  autoStartSession?: boolean
  isPublicChat?: boolean
  onTrialLimitReached?: (error: PublicTrialLimitError) => void
}

const START_CONVERSATION_MODE: ConversationMode = ConversationMode.Conversation

export default function VoiceChat({
  verbose = true,
  conversationId,
  onInputTranscription,
  onOutputTranscription,
  onOutputTranscriptionDone,
  onInputTranscriptionDone,
  onSessionStarting,
  onSessionActive,
  onSessionEnded,
  autoStartSession = false,
  isPublicChat,
  onTrialLimitReached,
}: VoiceChatProps) {
  const rt = useRealtime({
    conversationId,
    autoStartSession,
    isPublicChat,
    onTrialLimitReached,
    onInputTranscription,
    onInputTranscriptionDone,
    onOutputTranscription,
    onOutputTranscriptionDone,
    onSessionStarting,
    onSessionActive,
    onSessionEnded,
  })

  // Auto-start on mount if requested
  useEffect(() => {
    if (autoStartSession && !rt.isSessionActive) {
      rt.startSession()
    }
  }, [autoStartSession, rt.isSessionActive])

  // Attach data channel listeners from hook
  useEffect(() => {
    const dc = (rt as any).dataChannel as RTCDataChannel | null
    if (!dc) return
    const onMsg = rt.onDataChannelMessage as any
    const onOpen = rt.onDataChannelOpen as any
    const onClose = rt.onDataChannelClose as any
    dc.addEventListener('message', onMsg)
    dc.addEventListener('open', onOpen)
    dc.addEventListener('close', onClose)
    return () => {
      dc.removeEventListener('message', onMsg)
      dc.removeEventListener('open', onOpen)
      dc.removeEventListener('close', onClose)
    }
  }, [rt.dataChannel, rt.onDataChannelMessage, rt.onDataChannelOpen, (rt as any).onDataChannelClose])

  // Mobile interaction unlock for audio
  useEffect(() => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    const events = isMobile ? ['touchstart', 'touchend'] : ([] as string[])
    const handler = rt.handleUserInteraction as any
    events.forEach((event) => {
      document.addEventListener(event, handler, { once: true })
    })
    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, handler)
      })
    }
  }, [rt.handleUserInteraction])

  // Cleanup session on unmount
  useEffect(() => {
    console.log('useEffect mount', rt.isSessionActive)
    return () => {
      console.log('useEffect unmount try to stop session', rt.isSessionActive)
      try {
        rt.stopSession()
      } catch (e) {
        console.warn('Error stopping session on unmount:', e)
      }
    }
  }, [])

  if (!rt.isSessionActive) {
    return null
  }

  return (
    <>
      {/* <audio ref={rt.audioRef} /> */}
      <Controls
        verbose={verbose}
        handleConnectClick={rt.handleConnectClick}
        handleMicToggleClick={rt.handleMicToggleClick}
        isConnected={rt.isSessionActive}
        isListening={rt.isListening}
        audioStream={rt.audioStream}
        onPushToTalkStart={rt.onPushToTalkStart}
        onPushToTalkEnd={rt.onPushToTalkEnd}
        onSelectMode={rt.onSelectMode}
        selectedMode={START_CONVERSATION_MODE}
      />
    </>
  )
}
