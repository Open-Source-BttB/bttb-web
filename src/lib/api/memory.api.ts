import { api } from './api'
import { Memory, MemoryPayload, MemoryQuery } from './memory-types'

const mapMemory = (item: any): Memory => ({
  id: item.id,
  userId: item.user_id,
  agentId: item.agent_id,
  conversationId: item.conversation_id,
  memory: item.memory,
  createdAt: item.created_at,
  updatedAt: item.updated_at,
})

export const MemoryAPI = {
  listMemories: async ({ level = 'user', agentId, conversationId, limit = 50, offset = 0 }: MemoryQuery = {}): Promise<
    Memory[]
  > => {
    const params: Record<string, string | number | undefined> = {
      level,
      agent_id: agentId || undefined,
      conversation_id: conversationId || undefined,
      limit,
      offset,
    }

    const response = await api.get<any[]>('/memories', { params })
    return Array.isArray(response) ? response.map(mapMemory) : []
  },

  searchMemories: async ({
    query,
    limit = 50,
    offset = 0,
  }: {
    query: string
    limit?: number
    offset?: number
  }): Promise<Memory[]> => {
    const params: Record<string, string | number> = {
      query,
      limit,
      offset,
    }

    const response = await api.get<any[]>('/memories/search', { params })
    return Array.isArray(response) ? response.map(mapMemory) : []
  },

  createMemory: async (payload: MemoryPayload): Promise<Memory> => {
    const response = await api.post<any>('/memories', {
      memory: payload.memory,
      agent_id: payload.agentId,
      conversation_id: payload.conversationId,
    })

    return mapMemory(response)
  },

  updateMemory: async (id: number, memory: string): Promise<Memory> => {
    const response = await api.patch<any>(`/memories/${id}`, { memory })
    return mapMemory(response)
  },

  deleteMemory: async (id: number): Promise<void> => {
    await api.delete(`/memories/${id}`)
  },

  deleteAllMemories: async (query?: MemoryQuery): Promise<void> => {
    const params: Record<string, string | number | undefined> = {
      level: query?.level || 'user',
      agent_id: query?.agentId || undefined,
      conversation_id: query?.conversationId || undefined,
    }
    await api.delete('/memories', { params })
  },
}
