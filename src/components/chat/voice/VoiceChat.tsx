'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Controls from './Controls'
import { INSTRUCTIONS, TOOLS } from './config'

import { ChatAPI } from '@/api/chat.api'
import { MemoryAPI } from '@/api/memory.api'
import { UserMemory } from '@/data/memory'
import { useAuth } from '@/hooks'
import { ChatMessage, ConversationMode } from '../types'
import { BASE_URL, VOICE_MODEL } from './consts'

const START_CONVERSATION_MODE: ConversationMode = ConversationMode.Conversation

type ToolCallOutput = {
  response: string
  [key: string]: any
}

interface VoiceChatProps {
  verbose?: boolean
  agentId: string
  conversationId: string
  onInputTranscription?: (text: string) => void
  onOutputTranscription?: (text: string) => void
  onInputTranscriptionDone?: () => void
  onSessionStarting?: () => void
  onSessionActive?: () => void
  onSessionEnded?: (manuallyStopped?: boolean) => void
  autoStartSession?: boolean
}

export default function VoiceChat({
  verbose = true,
  conversationId,
  onInputTranscription,
  onOutputTranscription,
  onInputTranscriptionDone,
  onSessionStarting,
  onSessionActive,
  onSessionEnded,
  autoStartSession = false,
  agentId,
}: VoiceChatProps) {
  const { user } = useAuth()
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
  const audioTransceiver = useRef<RTCRtpTransceiver | null>(null)
  const audioElement = useRef<HTMLAudioElement | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  //
  const userMemoryRef = useRef<UserMemory | null>(null)
  const systemPromptRef = useRef<string | null>(null)
  const conversationMessagesRef = useRef<Pick<ChatMessage, 'role' | 'content'>[]>([])
  // const { addToast } = useToast()

  // Mobile-optimized audio constraints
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

    if (!audioElement.current) {
      audioElement.current = document.createElement('audio')
    }
    audioElement.current.autoplay = true
    ;(audioElement.current as any).playsInline = true // Important for mobile
    audioElement.current.muted = false
    audioElement.current.volume = 1.0
    audioElement.current.style.display = 'none' // Hide but keep in DOM

    // Add to DOM for mobile browsers
    if (!audioElement.current.parentNode) {
      document.body.appendChild(audioElement.current)
    }

    pc.ontrack = (e) => {
      console.log('Received audio track:', e.streams[0])
      if (audioElement.current && e.streams[0]) {
        audioElement.current.srcObject = e.streams[0]
        // Force play on mobile with better error handling
        audioElement.current
          .play()
          .then(() => {
            console.log('Audio playback started successfully')
          })
          .catch((error) => {
            console.error('Failed to play audio:', error)
            // Try to resume audio context if it's suspended
            if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
              audioContextRef.current.resume().then(() => {
                audioElement.current?.play().catch(console.error)
              })
            }
          })
      }
    }

    return pc
  }, [])

  const setupTracks = useCallback(
    async (pc: RTCPeerConnection) => {
      const constraints = getMobileAudioConstraints()
      const stream = await navigator.mediaDevices.getUserMedia(constraints)

      stream.getTracks().forEach((track) => {
        const sender = pc.addTrack(track, stream)
        if (sender) {
          tracks.current = [...(tracks.current || []), sender]
        }
      })
    },
    [getMobileAudioConstraints]
  )

  async function startSession() {
    try {
      if (isSessionStarted) return

      setIsSessionStarted(true)
      onSessionStarting?.()

      const [userMemory, prompt, conversationMessages, session] = await Promise.all([
        MemoryAPI.getUserMemory(),
        ChatAPI.getSystemPrompt(agentId, true),
        ChatAPI.getMessages(conversationId),
        ChatAPI.getVoiceSession(),
      ])

      userMemoryRef.current = userMemory
      systemPromptRef.current = prompt.prompt
      // TOFIX: conversationMessages is of type Item[], not ChatMessage[]
      // conversationMessagesRef.current = conversationMessages.map((msg) => ({
      //   role: msg.role,
      //   content: msg.content,
      // }))

      const sessionToken = session.client_secret.value

      console.log('Starting session with id:', session.id)

      const pc = setupPeerConnection()
      await setupTracks(pc)

      const dc = pc.createDataChannel('oai-events')
      setDataChannel(dc)

      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)

      const sdpResponse = await fetch(`${BASE_URL}?model=${VOICE_MODEL}`, {
        method: 'POST',
        body: offer.sdp,
        headers: {
          Authorization: `Bearer ${sessionToken}`,
          'Content-Type': 'application/sdp',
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
    }
  }

  function stopSession(manuallyStopped: boolean = false) {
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
    audioTransceiver.current = null

    // Clean up audio context
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }

    // Remove audio element from DOM
    if (audioElement.current && audioElement.current.parentNode) {
      audioElement.current.parentNode.removeChild(audioElement.current)
      audioElement.current = null
    }

    onSessionEnded?.(manuallyStopped)
  }

  async function startRecording() {
    try {
      const constraints = getMobileAudioConstraints()
      const newStream = await navigator.mediaDevices.getUserMedia(constraints)
      setAudioStream(newStream)

      if (tracks.current) {
        const micTrack = newStream.getAudioTracks()[0]
        tracks.current.forEach((sender) => {
          sender.replaceTrack(micTrack)
        })
      } else if (peerConnection.current) {
        newStream.getTracks().forEach((track) => {
          const sender = peerConnection.current?.addTrack(track, newStream)
          if (sender) {
            tracks.current = [...(tracks.current || []), sender]
          }
        })
      }

      setIsListening(true)
      console.log('Microphone started.')
    } catch (error) {
      console.error('Error accessing microphone:', error)
      // addToast({
      //   title: 'Microphone Error',
      //   description: 'Failed to access microphone. Please check permissions.',
      // })
    }
  }

  function stopRecording() {
    setIsListening(false)

    if (audioStream) {
      audioStream.getTracks().forEach((track) => track.stop())
    }
    setAudioStream(null)

    if (tracks.current) {
      const placeholderTrack = createEmptyAudioTrack()
      tracks.current.forEach((sender) => {
        sender.replaceTrack(placeholderTrack)
      })
    }
  }

  const handleConnectClick = async () => {
    if (isSessionActive) {
      console.log('Stopping session.')
      // Prevent immediate auto-reconnect while this component is still mounted
      setAllowAutoStart(false)
      stopSession(true)
    } else {
      console.log('Starting session.')
      startSession()
    }
  }

  const handleMicToggleClick = async () => {
    if (isListening) {
      console.log('Stopping microphone.')
      stopRecording()
    } else {
      console.log('Starting microphone.')
      startRecording()
    }
  }

  function createEmptyAudioTrack(): MediaStreamTrack {
    // Reuse existing audio context or create new one
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext()
    }
    const destination = audioContextRef.current.createMediaStreamDestination()
    return destination.stream.getAudioTracks()[0]
  }

  const sendClientEvent = useCallback(
    (message: any) => {
      if (dataChannel) {
        console.log('Sending message type:', message.type)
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
        const userMemory = await MemoryAPI.getUserMemory()
        userMemoryRef.current = userMemory
        console.log('User memory:', userMemory)
        toolCallOutput.userMemory = userMemory
      } else if (toolCall.name === 'save_user_info') {
        // if (!userMemoryRef.current) {
        //   console.error('User memory not found')
        //   return
        // }
        // const args = JSON.parse(output.arguments)
        // console.log('Saving user info:', args)
        // console.log('User memory:', userMemoryRef.current.memory)
        // const newMemory: Memory = {
        //   Type: 'user',
        //   Text: args.user_info,
        //   Category: args.category as 'Global' | 'AgentSpecific',
        // }
        // console.log('Saving user info:', newMemory)
        // userMemoryRef.current.memory.push(newMemory)
        // try {
        //   await MemoryAPI.updateUserMemory(userMemoryRef.current.id, userMemoryRef.current.memory)
        //   addToast({
        //     title: 'Success',
        //     description: `Memory: ${newMemory.Text} updated successfully.`,
        //   })
        // } catch (error) {
        //   console.error('Error updating user memory:', error)
        // }
      }

      sendClientEvent({
        type: 'conversation.item.create',
        item: {
          type: 'function_call_output',
          call_id: output.call_id,
          output: JSON.stringify(toolCallOutput),
        },
      })

      // Force a model response to make sure it responds after certain tool calls
      // if (toolCall.name === 'get_user_info' || toolCall.name === 'save_user_info') {
      //   sendClientEvent({
      //     type: 'response.create',
      //   });
      // }
    },
    [sendClientEvent]
  )

  const generateResponse = useCallback(async () => {
    console.log('Generating response')
    sendClientEvent({
      type: 'response.create',
    })
  }, [sendClientEvent])

  const stopModelSpeaking = useCallback(() => {
    if (currentResponseId) {
      console.log('Stopping model response:', currentResponseId)
      sendClientEvent({
        type: 'response.cancel',
        response_id: currentResponseId,
      })
      // Force the model speaking state to false immediately
      setIsModelSpeaking(false)
      setCurrentResponseId(null)
    }
  }, [currentResponseId, sendClientEvent])

  const handlePushToTalkStart = useCallback(async () => {
    console.log('Push to talk start, model speaking:', isModelSpeaking)
    if (!isSessionActive) return

    // First, stop the model immediately
    stopModelSpeaking()

    // Wait a tiny bit to ensure the stop event is processed
    await new Promise((resolve) => setTimeout(resolve, 50))

    // Then start the new recording flow
    sendClientEvent({
      type: 'input_audio_buffer.clear',
    })

    startRecording()
  }, [isSessionActive, isModelSpeaking, stopModelSpeaking, sendClientEvent, startRecording])

  const handlePushToTalkEnd = useCallback(() => {
    if (!isSessionActive) return

    // Stop recording
    stopRecording()

    // Only commit and generate response if we actually recorded something
    if (isListening) {
      sendClientEvent({
        type: 'input_audio_buffer.commit',
      })

      // Request a response from the model
      generateResponse()
    }
  }, [isSessionActive, isListening, sendClientEvent, generateResponse, stopRecording])

  const sessionUpdate = useCallback(
    (mode: ConversationMode = START_CONVERSATION_MODE) => {
      const instructions = (
        systemPromptRef.current
          ? `This is your personality and should behave according to it. Here it is: \n\n ${systemPromptRef.current} \n\n This is what you know about the user: \n\n {{user_memory}}
          \n\n Since the prompt is in english, you should respond in english at least your first interaction with the user. Also try to be short in answers. \n\n Conversation History:\n\n {{conversation_history}}
          `
          : INSTRUCTIONS
      )
        .replace('{{user_memory}}', userMemoryRef.current?.memory.map((m) => m.Text).join('\n') || '')
        .replace('{{conversation_history}}', JSON.stringify(conversationMessagesRef.current))

      console.log('pppp instructions', instructions)

      sendClientEvent({
        type: 'session.update',
        session: {
          turn_detection: {
            type: 'server_vad',
            create_response: mode === ConversationMode.Conversation,
            interrupt_response: mode === ConversationMode.Conversation,
          },
          input_audio_transcription: {
            model: 'whisper-1',
          },
          tools: TOOLS,
          instructions,
        },
      })
    },
    [sendClientEvent]
  )

  const handleSelectMode = useCallback(
    (mode: ConversationMode) => {
      console.log('Selected mode:', mode)
      if (mode === ConversationMode.Conversation) {
        startRecording()
      } else {
        stopRecording()
      }
      sessionUpdate(mode)
    },
    [sessionUpdate]
  )

  useEffect(() => {
    if (!dataChannel) return

    // Handler for incoming messages on the data channel
    const handleMessage = (e: MessageEvent) => {
      const event = JSON.parse(e.data)
      console.log('Received event type:', event.type)
      console.log('Event payload:', event)

      // Track model speaking state and response ID
      if (event.type === 'response.created') {
        console.log('Model started speaking, response_id:', event.response.id)
        setIsModelSpeaking(true)
        setCurrentResponseId(event.response.id)

        // Ensure audio is ready to play
        handleUserInteraction()
      } else if (event.type === 'response.cancelled') {
        console.log('Model explicitly stopped')
        setIsModelSpeaking(false)
        setCurrentResponseId(null)
      } else if (event.type === 'response.done') {
        console.log('Model finished speaking naturally')
        setIsModelSpeaking(false)
        setCurrentResponseId(null)

        if (event.response?.output?.[0]?.type === 'function_call') {
          handleToolCall(event.response.output[0])
        }

        // Handle output transcription
        if (event.response?.output?.[0]?.content[0].transcript && onOutputTranscription) {
          onOutputTranscription(event.response.output[0].content[0].transcript)
        }

        // Handle usage
        if (event.response?.usage) {
          // response.usage.total_tokens:364
          // response.usage.input_tokens:303
          // response.usage.output_tokens:61
          // response.usage.input_token_details.text_tokens:148
          // response.usage.input_token_details.audio_tokens:155
          // response.usage.input_token_details.cached_tokens:0
          // response.usage.input_token_details.cached_tokens_details.text_tokens:0
          // response.usage.input_token_details.cached_tokens_details.audio_tokens:0
          // response.usage.output_token_details.text_tokens:17
          // response.usage.output_token_details.audio_tokens:44

          console.log('Usage:', event.response.usage)
          // UsageAPI.createUsage({
          //   user_id: user?.id || '',
          //   ai_provider: 'openai',
          //   ai_model: VOICE_MODEL,
          //   agent_id: agentId,
          //   conversation_id: conversationId,
          //   //
          //   prompt_tokens: event.response.usage.input_tokens,
          //   completion_tokens: event.response.usage.output_tokens,
          //   total_tokens: event.response.usage.total_tokens,
          //   //
          //   prompt_text_tokens: event.response.usage.input_token_details.text_tokens,
          //   prompt_audio_tokens: event.response.usage.input_token_details.audio_tokens,
          //   prompt_cached_tokens: event.response.usage.input_token_details.cached_tokens,
          //   //
          //   completion_text_tokens: event.response.usage.output_token_details.text_tokens,
          //   completion_audio_tokens: event.response.usage.output_token_details.audio_tokens,
          // })

          // TODO: Handle usage details
        }
      } else if (event.type === 'error') {
        console.error('Received error event:', event)
        // Handle any cleanup needed on error
        setIsModelSpeaking(false)
        setCurrentResponseId(null)
      } else if (event.type === 'conversation.item.input_audio_transcription.completed') {
        // Handle input transcription
        if (event.transcript && onInputTranscription) {
          onInputTranscription(event.transcript)
        }
      } else if (event.type === 'response.audio_transcript.done') {
        if (onInputTranscriptionDone) onInputTranscriptionDone()
      }
    }

    // Handler for when the data channel opens
    const handleOpen = () => {
      console.log('Data channel opened.')
      setIsSessionActive(true)
      onSessionActive?.()

      // Initialize audio context and element
      handleUserInteraction()
      debugAudioStatus()

      sessionUpdate()
      generateResponse()
      if (START_CONVERSATION_MODE === ConversationMode.Conversation) {
        startRecording()
      } else {
        stopRecording()
      }
    }

    // Handler for when the data channel closes
    const handleClose = () => {
      console.log('Data channel closed.')
    }

    dataChannel.addEventListener('message', handleMessage)
    dataChannel.addEventListener('open', handleOpen)
    dataChannel.addEventListener('close', handleClose)

    // Cleanup event listeners on unmount or dataChannel change
    return () => {
      dataChannel.removeEventListener('message', handleMessage)
      dataChannel.removeEventListener('open', handleOpen)
      dataChannel.removeEventListener('close', handleClose)
    }
  }, [dataChannel, sendClientEvent, handleToolCall])

  // Handle user interaction for mobile audio
  const handleUserInteraction = useCallback(async () => {
    console.log('User interaction detected, initializing audio...')

    // Initialize audio context if not exists
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext()
      console.log('Created new audio context')
    }

    // Resume audio context if suspended (mobile browsers require user interaction)
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume()
      console.log('Resumed audio context')
    }

    // Ensure audio element is playing
    if (audioElement.current && audioElement.current.paused) {
      try {
        await audioElement.current.play()
        console.log('Audio element started playing')
      } catch (error) {
        console.error('Failed to play audio element:', error)
      }
    }
  }, [])

  useEffect(() => {
    if (autoStartSession && allowAutoStart && !isSessionActive) {
      startSession()
    }
  }, [autoStartSession, allowAutoStart, isSessionActive, startSession])

  // Debug audio element status
  const debugAudioStatus = useCallback(() => {
    if (audioElement.current) {
      console.log('Audio element status:', {
        paused: audioElement.current.paused,
        muted: audioElement.current.muted,
        volume: audioElement.current.volume,
        srcObject: audioElement.current.srcObject,
        readyState: audioElement.current.readyState,
        networkState: audioElement.current.networkState,
      })
    }
    if (audioContextRef.current) {
      console.log('Audio context status:', {
        state: audioContextRef.current.state,
        sampleRate: audioContextRef.current.sampleRate,
      })
    }
  }, [])

  // Expose debug function globally for console access
  useEffect(() => {
    ;(window as any).debugVoiceAudio = debugAudioStatus
    ;(window as any).handleVoiceUserInteraction = handleUserInteraction

    return () => {
      delete (window as any).debugVoiceAudio
      delete (window as any).handleVoiceUserInteraction
    }
  }, [debugAudioStatus, handleUserInteraction])

  // Add user interaction listeners for mobile only
  useEffect(() => {
    // Only listen to touch events on mobile devices
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    const events = isMobile ? ['touchstart', 'touchend'] : []

    const handleInteraction = () => {
      console.log('AHAAaaaaaaa user interaction')

      handleUserInteraction()
      debugAudioStatus() // Debug audio status on user interaction
    }

    events.forEach((event) => {
      document.addEventListener(event, handleInteraction, { once: true })
    })

    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, handleInteraction)
      })
    }
  }, [handleUserInteraction, debugAudioStatus])

  // Ensure session is closed when component unmounts (e.g., user switches modes)
  useEffect(() => {
    return () => {
      try {
        stopSession()
      } catch (e) {
        console.warn('Error stopping session on unmount:', e)
      }
    }
  }, [])

  if (!isSessionActive) {
    return null
  }

  return (
    <Controls
      verbose={verbose}
      handleConnectClick={handleConnectClick}
      handleMicToggleClick={handleMicToggleClick}
      isConnected={isSessionActive}
      isListening={isListening}
      audioStream={audioStream}
      onPushToTalkStart={handlePushToTalkStart}
      onPushToTalkEnd={handlePushToTalkEnd}
      onSelectMode={handleSelectMode}
      selectedMode={START_CONVERSATION_MODE}
    />
  )
}
