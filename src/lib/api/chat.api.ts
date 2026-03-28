import { ChatMessage, RealtimeSessionResponse } from '@/components/chat/types'
// import { createDummyChatMessage, createDummySpeechToTextResponse, createDummySystemPrompt } from '@/data/chat'
import { type VideoProgressEvent } from '@/lib/utils/video-progress-utils'
import { stripYouTubeIdsForSpeech } from '@/lib/utils/youtube-utils'
import { ChatInput, Item, MessageItem, ReasoningItem } from '../assistant'
import { api, SSEData } from './api'

interface SendMessageRequest {
  message: string
  conversation_id: string
  welcome_message?: string
  message_id?: string
  retry?: boolean
}

interface SaveVoiceChatMessageRequest {
  message: string
  conversation_id: string
  role: 'user' | 'assistant'
}

interface SystemPrompt {
  prompt: string
  updated_at: string
}

interface IChatMessage {
  id: number
  conversation_id: string
  role: 'user' | 'assistant'
  content: string
  images: any[]
  tool_calls: any[]
  metadata: any[]
  error?: string
  /** Persisted reasoning summary when user has reasoning persistence enabled (backend). */
  reasoning?: string | null
  created_at: string
  updated_at: string
  summarized: boolean
}

/**
 * Normalize API `reasoning` into markdown text for a ReasoningItem.
 */
function persistedReasoningToText(value: unknown): string | null {
  if (value == null) return null
  if (typeof value === 'string') {
    const t = value.trim()
    return t.length > 0 ? t : null
  }
  if (typeof value === 'object' && value !== null && 'text' in value) {
    const text = (value as { text?: unknown }).text
    if (typeof text === 'string') {
      const t = text.trim()
      return t.length > 0 ? t : null
    }
  }
  return null
}

function reasoningItemFromPersistedText(text: string): ReasoningItem {
  return {
    type: 'reasoning',
    content: [{ type: 'summary_text', text }],
  }
}

export interface RealtimeSessionParams {
  conversation_id: string
  model?: string
  voice?: string
  instructions?: string
  input_format?: string // pcm, pcma, pcmu
  output_format?: string // pcm, pcma, pcmu
  speed?: number // 0.25 - 1.5
  vad_mode?: string // server_vad | semantic_vad
}

export const ChatAPI = {
  /**
   * Get the response from the AI
   */
  turnResponse: async (conversationId: string, input: ChatInput, onMessage: (data: SSEData) => void): Promise<void> => {
    try {
      await api.stream(`/conversations/${conversationId}/turn-response`, input, {}, onMessage)
    } catch (error) {
      console.error('Error getting turn response:', error)
      throw error
    }
  },
  /**
   * Start a realtime session
   * @returns {Promise<{ value: string }>}
   */
  startRealtimeSession: async (sessionData: RealtimeSessionParams): Promise<{ value: string }> => {
    try {
      const response = await api.post<{ value: string }>(`/audio/realtime/session`, sessionData)
      return response
    } catch (error) {
      console.error('Error getting voice session:', error)
      throw error
    }
  },

  /**
   * Get messages for a conversation
   */
  getMessages: async (conversationId: string): Promise<Item[]> => {
    try {
      const response = await api.get<IChatMessage[]>(`/conversations/${conversationId}/messages`)
      const items: Item[] = []
      for (const message of response) {
        const reasoningText = persistedReasoningToText(message.reasoning)
        if (message.role === 'assistant' && reasoningText) {
          items.push(reasoningItemFromPersistedText(reasoningText))
        }
        const msg: MessageItem = {
          id: message.id,
          type: 'message',
          role: message.role,
          content: [
            { type: message.role === 'user' ? 'input_text' : 'output_text', text: message.content },
          ],
          error: message.error,
          created_at: message.created_at,
        }
        items.push(msg)
      }
      return items
    } catch (error) {
      console.error('Error getting messages:', error)
      throw error
    }
  },

  postRelatedVideoProgress: async (data: {
    yt_video_id: string
    conversation_id: string
    event: VideoProgressEvent
  }): Promise<void> => {
    try {
      await api.post('/related-video/progress', data)
    } catch (error) {
      console.error('Error posting related video progress:', {
        conversationId: data.conversation_id,
        ytVideoId: data.yt_video_id,
        event: data.event,
        error,
      })
      throw error
    }
  },

  /**
   * Send a message in a conversation
   */
  // sendMessage: async (data: SendMessageRequest): Promise<ChatMessage> => {
  //   try {
  //     // const response = await api.post<ChatMessage>('/chat', data)
  //     const response = await new Promise<ChatMessage>((resolve) =>
  //       setTimeout(
  //         () =>
  //           resolve(
  //             createDummyChatMessage({
  //               role: 'assistant',
  //               content: `AI response to: "${data.message}"`,
  //               conversation_id: data.conversation_id,
  //             })
  //           ),
  //         800
  //       )
  //     )
  //     return response
  //   } catch (error) {
  //     console.error('Error sending message:', error)
  //     throw error
  //   }
  // },

  /**
   * Save a voice chat message
   */
  saveMessage: async (conversationId: string, data: Partial<ChatMessage>): Promise<ChatMessage> => {
    try {
      const response = await api.post<ChatMessage>(`/conversations/${conversationId}/save-message`, data)
      return response
    } catch (error) {
      console.error('Error saving voice chat message:', error)
      throw error
    }
  },

  /**
   * Get the initial welcome message from the AI
   */
  // getInitialMessage: async (agentId: string): Promise<ChatMessage> => {
  //   try {
  //     // const response = await api.get<ChatMessage>(`/chat-welcome${agentId ? `?agent_id=${agentId}` : ''}`)

  //     const response = await new Promise<ChatMessage>((resolve) =>
  //       setTimeout(
  //         () =>
  //           resolve(
  //             createDummyChatMessage({
  //               role: 'assistant',
  //               content: `Hello! I'm your AI assistant${agentId ? ` (Agent: ${agentId})` : ''}. How can I help you today?`,
  //               conversation_id: 'initial-conversation',
  //             })
  //           ),
  //         600
  //       )
  //     )

  //     console.log('response', response)

  //     return {
  //       ...response,
  //       role: 'assistant',
  //     }
  //   } catch (error) {
  //     return {
  //       id: `fallback-${Date.now()}`,
  //       user_id: '0',
  //       conversation_id: '',
  //       content: "Hi! I'm your AI assistant. How can I help you today?",
  //       role: 'assistant',
  //       created_at: new Date().toISOString(),
  //       updated_at: new Date().toISOString(),
  //     }
  //   }
  // },

  // speechToText: async (data: {
  //   audio: Blob
  //   conversation_id: string
  //   agent_id: string
  // }): Promise<{ text: string; language: string }> => {
  //   try {
  //     // const formData = new FormData()
  //     // formData.append('audio', data.audio, 'audio.mp3')
  //     // formData.append('conversation_id', data.conversation_id)
  //     // formData.append('agent_id', data.agent_id)
  //     // const response = await api.post<{ text: string; language: string }>('/speech-to-text', formData)

  //     const response = await new Promise<{ text: string; language: string }>((resolve) =>
  //       setTimeout(
  //         () =>
  //           resolve(
  //             createDummySpeechToTextResponse({
  //               text: 'Tell me a short story.',
  //               language: 'en-US',
  //             })
  //           ),
  //         1000
  //       )
  //     )
  //     return response
  //   } catch (error) {
  //     console.error('Error transcribing audio:', error)
  //     throw error
  //   }
  // },

  /**
   * Stream speech-to-text over SSE with delta/done/error events
   */
  speechToTextStream: (
    data: { audio: Blob; conversation_id: string; agent_id: string },
    handlers: {
      onDelta?: (text: string) => void
      onDone?: (text: string, language?: string) => void
      onError?: (error: string) => void
    }
  ): { abort: () => void } => {
    let aborted = false

    ;(async () => {
      try {
        const form = new FormData()
        const type = (data.audio.type || 'audio/webm').split(';')[0]
        const subtype = (type.split('/')[1] || 'webm').split(';')[0]
        const filename = `audio.${subtype}`
        form.append('audio', data.audio, filename)
        form.append('conversation_id', data.conversation_id)
        form.append('agent_id', data.agent_id)

        await api.streamForm('/audio/transcriptions/stream', form, {}, (evt) => {
          if (aborted) return
          const eventType = evt.event || ''
          const payload = evt.data || {}
          switch (eventType) {
            case 'delta':
              handlers.onDelta?.(payload?.text || '')
              break
            case 'done':
              handlers.onDone?.(payload?.text || '', payload?.language)
              break
            case 'error':
              handlers.onError?.(payload?.message || 'Unknown transcription error')
              break
            default:
              if (typeof payload?.text === 'string') {
                handlers.onDelta?.(payload.text)
              }
              break
          }
        })
      } catch (err: any) {
        if (aborted) return
        handlers.onError?.(err?.message || 'Transcription stream error')
      }
    })()

    return {
      abort: () => {
        aborted = true
      },
    }
  },

  textToSpeech: async (data: { agent_id: string; text: string }): Promise<Blob> => {
    try {
      const sanitizedText = stripYouTubeIdsForSpeech(data.text)
      const payload = {
        agent_id: data.agent_id,
        text: sanitizedText,
      }
      const accept = 'audio/wav'
      const arrayBuffer = await api.post<ArrayBuffer>('/audio/tts/stream', payload, {
        responseType: 'arraybuffer',
        headers: {
          'Content-Type': 'application/json',
          Accept: accept,
        },
      })
      return new Blob([arrayBuffer], { type: accept })
    } catch (error) {
      console.error('Error converting text to speech:', error)
      throw error
    }
  },

  /**
   * Get system prompt for an agent
   */
  // getSystemPrompt: async (agentId: string, skipMemory = false): Promise<SystemPrompt> => {
  //   try {
  //     // const response = await api.get<SystemPrompt>(`/agents/${agentId}/system-prompt?skip_memory=${skipMemory}`)
  //     const response = await new Promise<SystemPrompt>((resolve) =>
  //       setTimeout(
  //         () =>
  //           resolve(
  //             createDummySystemPrompt({
  //               prompt: `You are a helpful AI assistant for agent ${agentId}. You should be friendly, professional, and provide accurate information. ${skipMemory ? 'Skip memory context for this conversation.' : 'Use relevant context from previous conversations.'}`,
  //               updated_at: new Date().toISOString(),
  //             })
  //           ),
  //         400
  //       )
  //     )
  //     console.log('getSystemPrompt: ', response)
  //     return response
  //   } catch (error) {
  //     console.error('Error getting system prompt:', error)
  //     throw error
  //   }
  // },
}
