export type MemoryLevel = 'user' | 'agent' | 'conversation'

export interface Memory {
  id: number
  userId: string
  agentId?: string | null
  conversationId?: string | null
  memory: string
  createdAt: string
  updatedAt: string
}

export interface MemoryQuery {
  level?: MemoryLevel
  agentId?: string | null
  conversationId?: string | null
  limit?: number
  offset?: number
}

export interface MemoryPayload {
  memory: string
  agentId?: string | null
  conversationId?: string | null
}
