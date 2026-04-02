import { Agent } from '@/components/chat/types'
import { api } from './api'

/**
 * Full payload for PUT /agents/:id. All fields must be present; missing fields
 * are treated as null by the backend.
 */
export type AgentUpdatePayload = {
  name: string
  description: string
  is_public: boolean
  is_stock: boolean
  is_marketplace: boolean
}

export const AgentAPI = {
  getAgentByAlias: async (alias: string): Promise<Agent> => {
    const path = `/agents/${alias}?is_alias=true`
    try {
      const data = await api.get<Agent>(path)
      return data
    } catch (error) {
      console.error('Error getting agent by alias:', error)
      throw error
    }
  },

  getAgentById: async (id: string): Promise<Agent> => {
    const path = `/agents/${id}`
    try {
      const data = await api.get<Agent>(path)
      console.log('data agent by id: ', data)

      return data
    } catch (error) {
      console.error('Error getting agent by id:', error)
      throw error
    }
  },

  getAgent: async (id: string): Promise<Agent> => {
    const path = `/agents/${id}`
    return await api.get<Agent>(path)
  },

  /** Full PUT: send all fields; backend treats missing as null. Use for general settings. */
  updateAgent: async (id: string, data: AgentUpdatePayload): Promise<Agent> => {
    const path = `/agents/${id}`
    try {
      const updated = await api.put<Agent>(path, data)
      return updated
    } catch (error) {
      console.error('Error updating agent:', error)
      throw error
    }
  },

  /** Partial PATCH: send only properties to change. Use for personality / single-field updates. */
  patchAgent: async (id: string, data: Partial<Agent>): Promise<Agent> => {
    const path = `/agents/${id}`
    try {
      const updated = await api.patch<Agent>(path, data)
      return updated
    } catch (error) {
      console.error('Error patching agent:', error)
      throw error
    }
  },

  create: async (data: Partial<Agent>): Promise<Agent> => {
    const path = '/agents'
    try {
      const created = await api.post<Agent>(path, data)
      return created
    } catch (error) {
      console.error('Error creating agent:', error)
      throw error
    }
  },

  list: async (params?: { is_stock?: boolean; is_marketplace?: boolean; mine?: boolean }): Promise<Agent[]> => {
    const search = new URLSearchParams()
    if (params?.is_stock) search.set('is_stock', 'true')
    if (params?.is_marketplace) search.set('is_marketplace', 'true')
    if (params?.mine) search.set('mine', 'true')
    const qs = search.toString()
    const path = qs ? `/agents?${qs}` : '/agents'
    try {
      const data = await api.get<Agent[]>(path)
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Error listing agents:', error)
      throw error
    }
  },
}
