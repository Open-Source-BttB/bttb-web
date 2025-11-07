import { api } from './api'

export interface AgentModelConfig {
  id: number
  ai_model_id: number
  agent_id: string
  name?: string
  parameters: Record<string, any>
  is_active?: boolean
  //   created_at?: string
  //   updated_at?: string
}

export interface AgentWithModelConfig {
  id: string
  name: string
  description?: string
  ai_model_config?: AgentModelConfig
}

export const AgentsAPI = {
  getAgent: async (id: string): Promise<AgentWithModelConfig> => {
    const path = `/agents/${id}`
    return await api.get<AgentWithModelConfig>(path)
  },

  createModelConfig: async (payload: {
    ai_model_id: number
    agent_id: string
    name?: string
    parameters: Record<string, any>
    is_active?: boolean
  }): Promise<AgentModelConfig> => {
    return await api.post<AgentModelConfig>('/ai/model-configs', payload)
  },

  updateModelConfig: async (
    id: number,
    payload: {
      ai_model_id: number
      name?: string
      parameters: Record<string, any>
      is_active?: boolean
    }
  ): Promise<AgentModelConfig> => {
    return await api.put<AgentModelConfig>(`/ai/model-configs/${id}`, payload)
  },
}
