import {
  createDummyAgentMemory,
  createDummyAgentMemoryForUpdate,
  createDummyUserMemory,
  createDummyUserMemoryForUpdate,
} from '@/data/memory'
import { api } from './api'

type Memory = {
  Text: string
}

type AgentMemory = {
  memory: Memory[]
}

type UserMemory = {
  memory: Memory[]
}

export const MemoryAPI = {
  /**
   * Get memories for an agent
   */
  getAgentMemory: async (agentId: string): Promise<AgentMemory> => {
    try {
      // const response = await api.get<AgentMemory>(`/agents/${agentId}/memory`)
      const response = await new Promise<AgentMemory>((resolve) =>
        setTimeout(() => resolve(createDummyAgentMemory(3, agentId)), 500)
      )
      return response
    } catch (error) {
      console.error('Error getting agent memory:', error)
      throw error
    }
  },

  /**
   * Create a memory
   */
  createAgentMemory: async (agentMemory: AgentMemory): Promise<void> => {
    try {
      // await api.post(`/agent-memories`, agentMemory)
      await new Promise<void>((resolve) =>
        setTimeout(() => {
          console.log('Dummy: Created agent memory with', agentMemory.memory.length, 'entries')
          resolve()
        }, 300)
      )
    } catch (error) {
      console.error('Error creating agent memory:', error)
      throw error
    }
  },

  /**
   * Update agent memory prompt
   */
  updateAgentMemoryPrompt: async (agentMemoryId: string, content: string): Promise<void> => {
    try {
      // await api.put(`/agent-memories/${agentMemoryId}`, { prompt: content })
      await new Promise<void>((resolve) =>
        setTimeout(() => {
          console.log('Dummy: Updated agent memory prompt for', agentMemoryId, 'with content length:', content.length)
          resolve()
        }, 250)
      )
    } catch (error) {
      console.error('Error updating agent memory:', error)
      throw error
    }
  },

  /**
   * Update agent memory content
   */
  updateAgentMemoryContent: async (agentMemoryId: string, memories: Memory[]): Promise<void> => {
    console.log('updateAgentMemoryContent', memories)
    try {
      // await api.put(`/agent-memories/${agentMemoryId}`, { memory: memories })
      await new Promise<void>((resolve) =>
        setTimeout(() => {
          console.log(
            'Dummy: Updated agent memory content for',
            agentMemoryId,
            'with',
            memories.length,
            'memory entries'
          )
          resolve()
        }, 350)
      )
    } catch (error) {
      console.error('Error updating agent memory content:', error)
      throw error
    }
  },

  /**
   * Get user memory
   */
  getUserMemory: async (): Promise<UserMemory> => {
    try {
      // const response = await api.get<UserMemory>(`/user-memory`)
      const response = await new Promise<UserMemory>((resolve) =>
        setTimeout(() => resolve(createDummyUserMemory(2)), 600)
      )
      console.log('getUserMemory response: ', response)
      return response
    } catch (error) {
      console.error('Error getting user memory:', error)
      throw error
    }
  },

  /**
   * Update user memory
   */
  updateUserMemory: async (userMemoryId: string, memories: Memory[]): Promise<void> => {
    try {
      // await api.put(`/user-memories/${userMemoryId}`, { memory: memories })
      await new Promise<void>((resolve) =>
        setTimeout(() => {
          console.log('Dummy: Updated user memory for', userMemoryId, 'with', memories.length, 'memory entries')
          resolve()
        }, 400)
      )
    } catch (error) {
      console.error('Error updating user memory:', error)
      throw error
    }
  },
}
