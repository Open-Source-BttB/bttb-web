'use client'

import { useCallback, useRef, useState } from 'react'
import { BASE_URL } from './consts'

import { ConversationMode } from '@/components/chat/types'
import { ChatAPI } from '@/lib/api/chat.api'
import { Item, MessageItem } from '@/lib/assistant'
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
      const toolCall = {
        name: output.name,
        arguments: output.arguments,
      }
      const toolCallOutput: ToolCallOutput = {
        response: `Tool call ${toolCall.name} executed successfully.`,
      }
      if (toolCall.name === 'get_user_info') {
        // const userMemory = await MemoryAPI.getUserMemory()
        // userMemoryRef.current = userMemory as any
        // toolCallOutput.userMemory = userMemory
      }
      sendClientEvent({
        type: 'conversation.item.create',
        item: {
          type: 'function_call_output',
          call_id: output.call_id,
          output: JSON.stringify(toolCallOutput),
        },
      })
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
      // console.log('startSession started', isStartingRef.current, isSessionStarted)
      isStartingRef.current = true
      setIsSessionStarted(true)
      onSessionStarting?.()

      const sessionResponse = await ChatAPI.startRealtimeSession({
        conversation_id: conversationId,
        instructions: 'Stay silent until I speak. User language: en-US.',
      })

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

  const isLastItemAssistantMessage = (item: Item) => {
    return !(!item || item.type !== 'message' || item.role !== 'assistant')
  }
  const isLastItemUserMessage = (item: Item) => {
    return item && item.type === 'message' && item.role === 'user'
  }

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
            }
          })
          await ChatAPI.saveMessage(conversationId, {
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

          await ChatAPI.saveMessage(conversationId, {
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
    [generateResponse, handleUserInteraction, sessionUpdate, startRecording, stopRecording]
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

  // useEffect(() => {
  //   if (!dataChannel) return

  //   const handleMessage = async (e: MessageEvent) => {
  //     const event = JSON.parse(e.data)

  //     console.log('event.type', event.type)
  //     console.log('event', { ...event })

  //     switch (event.type) {
  //       case 'session.created': {
  //         // await handleUserInteraction()
  //         // debugAudioStatus()
  //         sessionUpdate()
  //         generateResponse()
  //         if (START_CONVERSATION_MODE === ConversationMode.Conversation) {
  //           startRecording()
  //         } else {
  //           stopRecording()
  //         }
  //         break
  //       }
  //       case 'response.created': {
  //         setIsModelSpeaking(true)
  //         setCurrentResponseId(event.response.id)
  //         await handleUserInteraction()
  //         break
  //       }
  //       case 'response.cancelled': {
  //         setIsModelSpeaking(false)
  //         setCurrentResponseId(null)
  //         break
  //       }
  //       case 'response.done': {
  //         setIsModelSpeaking(false)
  //         setCurrentResponseId(null)

  //         // if (event.response?.output?.[0]?.type === 'function_call') {
  //         //   handleToolCall(event.response.output[0])
  //         // }

  //         // // Some models also include transcript here
  //         // const content = event.response?.output?.[0]?.content?.[0]
  //         // const transcript = content?.transcript
  //         // if (typeof transcript === 'string' && transcript.trim().length > 0) {
  //         //   onOutputTranscription?.(transcript)
  //         //   onOutputTranscriptionDone?.(transcript)
  //         //   persistMessage?.('assistant', transcript, { spoken: true }).catch(() => {})
  //         // }
  //         break
  //       }

  //       // case 'response.output_text.delta': {
  //       //   const delta: string = event?.delta || ''
  //       //   assistantTextRef.current += typeof delta === 'string' ? delta : ''
  //       //   onOutputTranscription?.(assistantTextRef.current)
  //       //   break
  //       // }
  //       // case 'response.output_text.done': {
  //       //   const full = assistantTextRef.current.trim()
  //       //   if (full) {
  //       //     onOutputTranscriptionDone?.(full)
  //       //     persistMessage?.('assistant', full, { spoken: true }).catch(() => {})
  //       //   }
  //       //   assistantTextRef.current = ''
  //       //   break
  //       // }
  //       case 'conversation.item.input_audio_transcription.delta': {
  //         let partial = ''
  //         if (typeof event.delta === 'string') {
  //           partial = event.delta
  //         }
  //         userMessageContentRef.current += partial
  //         {
  //           const lastItem = chatMessages[chatMessages.length - 1]
  //           console.log('lastItem user', { ...lastItem })

  //           if (isLastItemUserMessage(lastItem)) {
  //             const contentItem = (lastItem as MessageItem).content[0]
  //             if (contentItem && contentItem.type === 'output_text') {
  //               contentItem.text += partial
  //             }
  //           } else {
  //             chatMessages.push({
  //               type: 'message',
  //               role: 'user',
  //               content: [{ type: 'output_text', text: userMessageContentRef.current }],
  //             } as MessageItem)
  //           }
  //         }
  //         setChatMessages([...chatMessages])
  //         break
  //       }
  //       case 'conversation.item.input_audio_transcription.completed': {
  //         userMessageContentRef.current = ''
  //         break
  //       }
  //       case 'response.output_audio_transcript.delta': {
  //         let partial = ''
  //         if (typeof event.delta === 'string') {
  //           partial = event.delta
  //         }
  //         assistantMessageContentRef.current += partial

  //         {
  //           const lastItem = chatMessages[chatMessages.length - 1]
  //           console.log('lastItem assistant', { ...lastItem })
  //           if (isLastItemAssistantMessage(lastItem)) {
  //             const contentItem = (lastItem as MessageItem).content[0]
  //             if (contentItem && contentItem.type === 'output_text') {
  //               contentItem.text += partial
  //             }
  //           } else {
  //             chatMessages.push({
  //               type: 'message',
  //               role: 'assistant',
  //               content: [{ type: 'output_text', text: assistantMessageContentRef.current }],
  //             } as MessageItem)
  //           }
  //         }
  //         setChatMessages([...chatMessages])
  //         break
  //       }
  //       case 'response.output_audio_transcript.done': {
  //         // const full: string = event?.transcript || ''
  //         // if (full && full.trim()) {
  //         //   onOutputTranscription?.(full)
  //         //   onOutputTranscriptionDone?.(full)
  //         //   persistMessage?.('assistant', full, { spoken: true }).catch(() => {})
  //         // }
  //         assistantMessageContentRef.current = ''
  //         break
  //       }
  //       case 'error': {
  //         setIsModelSpeaking(false)
  //         setCurrentResponseId(null)
  //         break
  //       }
  //       default: {
  //         // no-op
  //       }
  //     }
  //   }

  //   const handleOpen = async () => {
  //     setIsSessionActive(true)
  //     onSessionActive?.()
  //   }

  //   dataChannel.addEventListener('message', handleMessage)
  //   dataChannel.addEventListener('open', handleOpen)

  //   return () => {
  //     dataChannel.removeEventListener('message', handleMessage)
  //     dataChannel.removeEventListener('open', handleOpen)
  //   }
  // }, [
  //   dataChannel,
  //   handleUserInteraction,
  //   sessionUpdate,
  //   generateResponse,
  //   startRecording,
  //   stopRecording,
  //   onSessionActive,
  // ])

  // useEffect(() => {
  //   const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  //   const events = isMobile ? ['touchstart', 'touchend'] : []

  //   events.forEach((event) => {
  //     document.addEventListener(event, handleUserInteraction, { once: true })
  //   })

  //   return () => {
  //     events.forEach((event) => {
  //       document.removeEventListener(event, handleUserInteraction)
  //     })
  //   }
  // }, [])

  // useEffect(() => {
  //   console.log('useEffect mount', isSessionActive)
  //   return () => {
  //     console.log('useEffect unmount', isSessionActive)
  //     try {
  //       stopSession()
  //     } catch (e) {
  //       console.warn('Error stopping session on unmount:', e)
  //     }
  //   }
  // }, [])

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
