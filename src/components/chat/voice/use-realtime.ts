'use client'

import { useCallback, useRef, useState } from 'react'
import { BASE_URL } from './consts'

import { ConversationMode } from '@/components/chat/types'
import { ChatAPI } from '@/lib/api/chat.api'
import { PublicAPI, PublicTrialLimitError } from '@/lib/api/public.api'
import { YoutubeAPI } from '@/lib/api/youtube.api'
import { RealtimeTranscriptService } from '@/lib/realtime-transcript'
import useConversationStore from '@/stores/useConversationStore'

const START_CONVERSATION_MODE: ConversationMode = ConversationMode.Conversation

export interface UseRealtimeArgs {
  conversationId: string
  autoStartSession?: boolean
  onInputTranscription?: (partial: string) => void
  onInputTranscriptionDone?: (full: string) => void
  onOutputTranscription?: (partial: string) => void
  onOutputTranscriptionDone?: (full: string) => void
  onSessionStarting?: () => void
  onSessionActive?: () => void
  onSessionEnded?: (manuallyStopped?: boolean) => void
  persistMessage?: (role: 'user' | 'assistant', text: string, meta?: { spoken: boolean }) => Promise<void>
  isPublicChat?: boolean
  onTrialLimitReached?: (error: PublicTrialLimitError) => void
}

type ToolCallOutput = {
  response: string
  [key: string]: any
}

export function useRealtime({
  conversationId,
  autoStartSession = false,
  onInputTranscription,
  onInputTranscriptionDone,
  onOutputTranscription,
  onOutputTranscriptionDone,
  onSessionStarting,
  onSessionActive,
  onSessionEnded,
  persistMessage,
  isPublicChat,
  onTrialLimitReached,
}: UseRealtimeArgs) {
  const [conversationMode, setConversationMode] = useState<ConversationMode>(START_CONVERSATION_MODE)
  const [allowAutoStart, setAllowAutoStart] = useState(true)
  const [isSessionActive, setIsSessionActive] = useState(false)
  const [isSessionStarted, setIsSessionStarted] = useState(false)
  const [isModelSpeaking, setIsModelSpeaking] = useState(false)
  const [currentResponseId, setCurrentResponseId] = useState<string | null>(null)

  const [isListening, setIsListening] = useState(false)
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null)
  const [dataChannel, setDataChannel] = useState<RTCDataChannel | null>(null)

  const tracks = useRef<RTCRtpSender[] | null>(null)
  const peerConnection = useRef<RTCPeerConnection | null>(null)
  const audioElement = useRef<HTMLAudioElement | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const assistantMessageContentRef = useRef<string>('')
  const userMessageContentRef = useRef<string>('')

  const assistantTextRef = useRef<string>('')
  const userTextRef = useRef<string>('')
  const isStartingRef = useRef<boolean>(false)
  const stopSessionRef = useRef<(manuallyStopped?: boolean) => void>(() => {})

  const getMobileAudioConstraints = useCallback(() => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    if (isMobile) {
      return {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000,
          channelCount: 1,
          latency: 0.01,
        },
      }
    }
    return { audio: true }
  }, [])

  const setupPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection()

    const targetAudioEl = audioRef.current || audioElement.current
    if (!targetAudioEl) {
      audioElement.current = document.createElement('audio')
    }
    const el = audioRef.current || audioElement.current!
    el.autoplay = true
    ;(el as any).playsInline = true
    el.muted = false
    el.volume = 1.0
    el.style.display = 'none'

    pc.ontrack = (e) => {
      if ((audioRef.current || audioElement.current) && e.streams[0]) {
        const audioEl = audioRef.current || audioElement.current!
        audioEl.srcObject = e.streams[0]
        audioEl.play().catch(async () => {
          if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
            await audioContextRef.current.resume()
            await audioEl.play().catch(() => {})
          }
        })
      }
    }

    return pc
  }, [])

  const setupTracks = useCallback(async (pc: RTCPeerConnection) => {
    const constraints = getMobileAudioConstraints()
    const stream = await navigator.mediaDevices.getUserMedia(constraints)
    stream.getTracks().forEach((track) => {
      const sender = pc.addTrack(track, stream)
      if (sender) {
        tracks.current = [...(tracks.current || []), sender]
      }
    })
  }, [])

  const createEmptyAudioTrack = useCallback((): MediaStreamTrack => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext()
    }
    const destination = audioContextRef.current.createMediaStreamDestination()
    return destination.stream.getAudioTracks()[0]
  }, [])

  const sendClientEvent = useCallback(
    (message: any) => {
      if (dataChannel) {
        message.event_id = message.event_id || crypto.randomUUID()
        dataChannel.send(JSON.stringify(message))
      } else {
        console.error('Failed to send message - no data channel available', message)
      }
    },
    [dataChannel]
  )

  const handleToolCall = useCallback(
    async (output: any) => {
      let parsedArguments = null
      try {
        parsedArguments = JSON.parse(output.arguments)
      } catch (error) {
        parsedArguments = null
      }

      if (!parsedArguments) {
        console.error('Failed to parse arguments for tool call', output)
        return
      }

      const toolCall = {
        name: output.name,
        arguments: parsedArguments,
      }
      console.log('toolCalltoolCall  ===', toolCall)

      const toolCallOutput: ToolCallOutput = {
        response: `Tool call ${toolCall.name} executed successfully.`,
      }
      if (toolCall.name === 'get_relevant_videos') {
        const videos = await YoutubeAPI.getRelevantVideos({ query: parsedArguments.query || parsedArguments })
        toolCallOutput.results = videos.results
        toolCallOutput.count = videos.count
        toolCallOutput.query = videos.query

        sendClientEvent({
          type: 'conversation.item.create',
          item: {
            type: 'function_call_output',
            call_id: output.call_id,
            output: JSON.stringify(toolCallOutput),
          },
        })
      }

      // Force a model response to make sure it responds after certain tool calls
      sendClientEvent({ type: 'response.create' })
    },
    [sendClientEvent]
  )

  const generateResponse = useCallback(() => {
    sendClientEvent({ type: 'response.create' })
  }, [sendClientEvent])

  const stopModelSpeaking = useCallback(() => {
    if (currentResponseId) {
      sendClientEvent({ type: 'response.cancel', response_id: currentResponseId })
      setIsModelSpeaking(false)
      setCurrentResponseId(null)
    }
  }, [currentResponseId, sendClientEvent])

  const startRecording = useCallback(async () => {
    try {
      const constraints = getMobileAudioConstraints()
      const newStream = await navigator.mediaDevices.getUserMedia(constraints)
      setAudioStream(newStream)

      if (tracks.current) {
        const micTrack = newStream.getAudioTracks()[0]
        tracks.current.forEach((sender) => sender.replaceTrack(micTrack))
      } else if (peerConnection.current) {
        newStream.getTracks().forEach((track) => {
          const sender = peerConnection.current!.addTrack(track, newStream)
          if (sender) {
            tracks.current = [...(tracks.current || []), sender]
          }
        })
      }
      setIsListening(true)
    } catch (error) {
      console.error('Error accessing microphone:', error)
    }
  }, [])

  const stopRecording = useCallback(() => {
    setIsListening(false)
    try {
      useConversationStore.getState().setCanSpeakHintVisible(false)
    } catch {}
    if (audioStream) {
      audioStream.getTracks().forEach((track) => track.stop())
    }
    setAudioStream(null)
    if (tracks.current) {
      const placeholderTrack = createEmptyAudioTrack()
      tracks.current.forEach((sender) => sender.replaceTrack(placeholderTrack))
    }
  }, [audioStream, createEmptyAudioTrack])

  const handlePushToTalkStart = useCallback(async () => {
    if (!isSessionActive) return
    stopModelSpeaking()
    await new Promise((r) => setTimeout(r, 50))
    sendClientEvent({ type: 'input_audio_buffer.clear' })
    sendClientEvent({ type: 'output_audio_buffer.clear' })
    startRecording()
  }, [isSessionActive, stopModelSpeaking, sendClientEvent, startRecording])

  const handlePushToTalkEnd = useCallback(() => {
    if (!isSessionActive) return
    stopRecording()
    if (isListening) {
      sendClientEvent({ type: 'input_audio_buffer.commit' })
      generateResponse()
    }
  }, [isSessionActive, isListening, sendClientEvent, generateResponse, stopRecording])

  const sessionUpdate = useCallback(
    (mode: ConversationMode = START_CONVERSATION_MODE) => {
      sendClientEvent({
        type: 'session.update',
        session: {
          type: 'realtime',
          audio: {
            input: {
              turn_detection: {
                type: 'server_vad',
                create_response: mode === ConversationMode.Conversation,
                interrupt_response: mode === ConversationMode.Conversation,
              },
            },
            output: {
              // voice: 'alloy',
            },
          },
        },
      })
    },
    [sendClientEvent]
  )

  const handleSelectMode = useCallback(
    (mode: ConversationMode) => {
      if (mode === ConversationMode.Conversation) {
        startRecording()
      } else {
        stopRecording()
      }
      sessionUpdate(mode)
    },
    [sessionUpdate, startRecording, stopRecording]
  )

  const handleUserInteraction = useCallback(async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext()
    }
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume()
    }
    const audioEl = audioRef.current || audioElement.current
    if (audioEl && audioEl.paused) {
      try {
        await audioEl.play()
      } catch {}
    }
  }, [])

  const startSession = async () => {
    try {
      if (isSessionStarted) return
      isStartingRef.current = true
      setIsSessionStarted(true)
      onSessionStarting?.()

      const sessionParams = {
        conversation_id: conversationId,
        instructions: 'Stay silent until I speak. User language: en-US.',
      }

      const sessionResponse = isPublicChat
        ? await PublicAPI.startRealtimeSession(sessionParams)
        : await ChatAPI.startRealtimeSession(sessionParams)

      const sessionToken = sessionResponse.value

      const pc = setupPeerConnection()
      await setupTracks(pc)

      const dc = pc.createDataChannel('oai-events')
      setDataChannel(dc)

      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)

      const sdpResponse = await fetch(`${BASE_URL}`, {
        method: 'POST',
        body: offer.sdp,
        headers: {
          'Content-Type': 'application/sdp',
          Authorization: `Bearer ${sessionToken}`,
        },
      })

      const answer: RTCSessionDescriptionInit = {
        type: 'answer',
        sdp: await sdpResponse.text(),
      }
      await pc.setRemoteDescription(answer)
      peerConnection.current = pc
    } catch (error) {
      console.error('Error starting session:', error)
      setIsSessionStarted(false)
      if (error instanceof PublicTrialLimitError) {
        onTrialLimitReached?.(error)
      }
      onSessionEnded?.(false)
    } finally {
      isStartingRef.current = false
    }
  }

  const stopSession = (manuallyStopped: boolean = false) => {
    try {
      console.log('stopSession', manuallyStopped)
      // Reset transcript placeholders on stop
      try {
        transcript.reset()
      } catch {}
      try {
        useConversationStore.getState().setCanSpeakHintVisible(false)
      } catch {}
      if (dataChannel) {
        dataChannel.close()
      }
      if (peerConnection.current) {
        peerConnection.current.close()
      }
      setIsSessionStarted(false)
      setIsSessionActive(false)
      setDataChannel(null)
      peerConnection.current = null
      if (audioStream) {
        audioStream.getTracks().forEach((track) => track.stop())
      }
      setAudioStream(null)
      setIsListening(false)

      if (audioContextRef.current) {
        audioContextRef.current.close()
        audioContextRef.current = null
      }

      onSessionEnded?.(manuallyStopped)
    } catch (e) {
      console.warn('Error stopping session:', e)
    }
  }
  stopSessionRef.current = stopSession

  const handleConnectClick = useCallback(() => {
    if (isSessionActive) {
      setAllowAutoStart(false)
      stopSession(true)
    } else {
      startSession()
    }
  }, [isSessionActive])

  const handleMicToggleClick = useCallback(() => {
    if (isListening) {
      stopRecording()
    } else {
      startRecording()
    }
  }, [isListening, startRecording, stopRecording])

  // Transcript placeholder service for ordered streaming
  const transcriptServiceRef = useRef<RealtimeTranscriptService | null>(null)
  if (!transcriptServiceRef.current) {
    transcriptServiceRef.current = new RealtimeTranscriptService({
      getMessages: () => useConversationStore.getState().chatMessages,
      setMessages: (msgs) => useConversationStore.getState().setChatMessages(msgs),
    })
  }
  const transcript = transcriptServiceRef.current

  const saveVoiceChatMessage = useCallback(
    async (data: {
      role: 'user' | 'assistant'
      content: string
      metadata?: Record<string, unknown>
    }) => {
      const payload = {
        role: data.role,
        content: data.content,
        metadata: data.metadata,
      }
      try {
        if (isPublicChat) {
          await PublicAPI.saveMessage(conversationId, payload)
        } else {
          await ChatAPI.saveMessage(conversationId, payload)
        }
      } catch (error) {
        if (error instanceof PublicTrialLimitError) {
          stopSessionRef.current(false)
          onTrialLimitReached?.(error)
          return
        }
        throw error
      }
    },
    [conversationId, isPublicChat, onTrialLimitReached],
  )

  const onDataChannelMessage = useCallback(
    async (e: MessageEvent) => {
      const event = JSON.parse(e.data)

      console.log('event.type', event.type)
      console.log('eventt', { ...event })

      const hideQuietHint = () => useConversationStore.getState().setCanSpeakHintVisible(false)
      const showQuietHintSoon = () => {
        const setVisible = useConversationStore.getState().setCanSpeakHintVisible
        try {
          ;(window as any).__rtQuietTimer && clearTimeout((window as any).__rtQuietTimer)
        } catch {}
        ;(window as any).__rtQuietTimer = setTimeout(() => setVisible(true), 500)
      }

      switch (event.type) {
        case 'session.created': {
          sessionUpdate()
          // generateResponse()
          if (START_CONVERSATION_MODE === ConversationMode.Conversation) {
            startRecording()
          } else {
            stopRecording()
          }
          showQuietHintSoon()
          break
        }
        case 'session.updated': {
          showQuietHintSoon()
          break
        }
        case 'response.created': {
          setIsModelSpeaking(true)
          setCurrentResponseId(event.response.id)
          await handleUserInteraction()
          hideQuietHint()
          break
        }
        case 'response.cancelled': {
          setIsModelSpeaking(false)
          setCurrentResponseId(null)
          break
        }
        case 'response.done': {
          setIsModelSpeaking(false)
          setCurrentResponseId(null)

          let content = ''
          event.response.output.forEach((output: any) => {
            if (output.type === 'message') {
              content += output.content[0].transcript
            } else if (output.type === 'function_call') {
              handleToolCall(output)
            }
          })
          await saveVoiceChatMessage({
            role: 'assistant',
            content,
            metadata: {
              ProviderProperties: {
                voice_chat: useConversationStore.getState().chatMode,
              },
            },
          })

          break
        }
        case 'input_audio_buffer.speech_started': {
          hideQuietHint()
          if (event.item_id) transcript.onUserSpeechStarted(event.item_id)
          break
        }
        case 'conversation.item.input_audio_transcription.delta': {
          const delta = typeof event.delta === 'string' ? event.delta : ''
          if (event.item_id && delta) transcript.onUserTranscriptionDelta(event.item_id, delta)
          hideQuietHint()
          break
        }
        case 'conversation.item.input_audio_transcription.completed': {
          if (event.item_id) transcript.onUserTranscriptionCompleted(event.item_id, event.transcript)

          await saveVoiceChatMessage({
            role: 'user',
            content: event.transcript,
            metadata: {
              ProviderProperties: {
                voice_chat: useConversationStore.getState().chatMode,
              },
            },
          })
          break
        }
        case 'response.output_item.added': {
          const item = event.item
          if (item && item.type === 'message' && item.role === 'assistant') transcript.onAssistantItemAdded(item.id)
          hideQuietHint()
          break
        }
        case 'conversation.item.added': {
          const item = event.item
          if (item && item.type === 'message' && item.role === 'assistant') transcript.onAssistantItemAdded(item.id)
          hideQuietHint()
          break
        }
        case 'response.output_audio_transcript.delta': {
          const delta = typeof event.delta === 'string' ? event.delta : ''
          if (event.item_id && delta) transcript.onAssistantTranscriptDelta(event.item_id, delta)
          hideQuietHint()
          break
        }
        case 'response.output_audio_transcript.done': {
          if (event.item_id) transcript.onAssistantTranscriptDone(event.item_id)
          break
        }
        case 'response.output_audio.done': {
          if (event.item_id) transcript.onAssistantTranscriptDone(event.item_id)
          break
        }
        case 'error': {
          setIsModelSpeaking(false)
          setCurrentResponseId(null)
          break
        }
        default: {
        }
      }
    },
    [
      conversationId,
      generateResponse,
      handleToolCall,
      handleUserInteraction,
      saveVoiceChatMessage,
      sessionUpdate,
      startRecording,
      stopRecording,
    ],
  )

  const onDataChannelOpen = useCallback(async () => {
    setIsSessionActive(true)
    onSessionActive?.()
  }, [onSessionActive])

  const onDataChannelClose = useCallback(() => {
    try {
      useConversationStore.getState().setCanSpeakHintVisible(false)
    } catch {}
  }, [])

  return {
    // state
    isSessionActive,
    isListening,
    isModelSpeaking,
    audioStream,

    // refs
    audioRef,

    // UI handlers
    handleConnectClick,
    handleMicToggleClick,
    onPushToTalkStart: handlePushToTalkStart,
    onPushToTalkEnd: handlePushToTalkEnd,
    onSelectMode: handleSelectMode,

    // advanced
    startSession,
    stopSession,
    generateResponse,
    stopModelSpeaking,
    // events for component-level effects
    dataChannel,
    handleUserInteraction,
    onDataChannelMessage,
    onDataChannelOpen,
    onDataChannelClose,
  }
}
