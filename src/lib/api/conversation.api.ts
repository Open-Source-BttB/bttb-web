import { ChatConversation, ChatMessage } from '@/components/chat/types'
import { api } from './api'

interface CreateConversationRequest {
  name: string
  agent_id: string
  metadata?: {
    workout?: {
      id: string
      selectedYoutubeIds: string[]
    }
  }
}

interface UpdateConversationRequest {
  name?: string
  metadata?: {
    workout?: {
      id: string
      selectedYoutubeIds: string[]
    }
  }
}

interface SendMessageRequest {
  message: string
  conversation_id: string
  first_name: string
  last_name: string
}

export const ConversationAPI = {
  /**
   * Get conversations for a specific agent
   */
  getAgentConversations: async (agentId: string): Promise<ChatConversation[]> => {
    try {
      const response = await api.get<any>(`/agents/${agentId}/conversations`)
      const conversations = Array.isArray(response)
        ? response
        : Array.isArray(response?.conversations)
          ? response.conversations
          : []
      return conversations || []
    } catch (error) {
      console.error('Error getting agent conversations:', error)
      throw error
    }
  },

  /**
   * Get a specific conversation by ID
   */
  getConversation: async (conversationId: string): Promise<ChatConversation> => {
    try {
      const response = await api.get<ChatConversation>(`/conversations/${conversationId}`)
      return response
    } catch (error) {
      console.error('Error getting conversation:', error)
      throw error
    }
  },

  /**
   * Create a new conversation
   */
  createConversation: async (data: CreateConversationRequest): Promise<ChatConversation> => {
    try {
      const response = await api.post<ChatConversation>(`/conversations`, data)
      return response
    } catch (error) {
      console.error('Error creating conversation:', error)
      throw error
    }
  },

  /**
   * Update an existing conversation
   */
  updateConversation: async (conversationId: string, data: UpdateConversationRequest): Promise<ChatConversation> => {
    try {
      const response = await api.patch<ChatConversation>(`/conversations/${conversationId}`, data)
      return response
    } catch (error) {
      console.error('Error updating conversation:', error)
      throw error
    }
  },

  /**
   * Move a conversation to a folder (null for root)
   */
  moveConversation: async (conversationId: string, folderId: string | null): Promise<void> => {
    try {
      await api.post(`/conversations/${conversationId}/move`, {
        folder_id: folderId,
      })
    } catch (error) {
      console.error('Error moving conversation:', error)
      throw error
    }
  },

  /**
   * Delete a conversation
   */
  deleteConversation: async (conversationId: string): Promise<void> => {
    try {
      await api.delete(`/conversations/${conversationId}`)
    } catch (error) {
      console.error('Error deleting conversation:', error)
      throw error
    }
  },

  /**
   * Get messages for a conversation
   */
  getMessages: async (conversationId: string): Promise<ChatMessage[]> => {
    try {
      const response = await api.get<ChatMessage[]>(`/conversations/${conversationId}/messages`)
      return response || []
    } catch (error) {
      console.error('Error getting messages:', error)
      throw error
    }
  },

  /**
   * Send a message in a conversation
   */
  sendMessage: async (data: SendMessageRequest): Promise<ChatMessage> => {
    try {
      const response = await api.post<ChatMessage>('/chat', data)
      return response
    } catch (error) {
      console.error('Error sending message:', error)
      throw error
    }
  },
  /**
   * Create a new conversation, optionally in a folder
   */
  createConversationInFolder: async (
    agentId: string,
    name: string,
    folderId: string | null
  ): Promise<ChatConversation> => {
    try {
      const body: any = { name, agent_id: agentId }
      if (folderId) body.folder_id = folderId
      const response = await api.post<ChatConversation>(`/conversations`, body)
      return response
    } catch (error) {
      console.error('Error creating conversation:', error)
      throw error
    }
  },
}
