import { AIModelConfig } from '@/components/ai/types'
import { api } from './api'

export interface ProviderParamDefinition {
  // Generic definition that can support number, bool, enum, and range (via min/max/step)
  type: 'number' | 'boolean' | 'bool' | 'enum' | 'range'
  default?: any
  description?: string
  readonly?: boolean
  depends_on?: string[]
  min?: number
  max?: number
  step?: number
  options?: string[]
}

export interface AIProvider {
  id: number
  provider_name: string
  parameters: Record<string, ProviderParamDefinition>
  created_at?: string
  updated_at?: string
}

export interface AIModel {
  id: number
  ai_provider_id: number
  model_name: string
  model_id: string
  description?: string
  config_params: string[]
  override_parameters?: Record<string, Partial<ProviderParamDefinition>>
  is_active: boolean
  is_enabled: boolean
  provider_name?: string
  created_at?: string
  updated_at?: string
}

export const AIModelsAPI = {
  getModels: async (): Promise<AIModel[]> => {
    try {
      const data = await api.get<AIModel[]>('/ai/models')
      console.log('getModels data', data)
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Error getting models:', error)
      return []
    }
  },

  getProviders: async (): Promise<AIProvider[]> => {
    try {
      const data = await api.get<AIProvider[]>('/ai/providers')
      console.log('getProviders data', data)
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Error getting providers:', error)
      return []
    }
  },

  getModelConfig: async (agentId: string): Promise<AIModelConfig> => {
    try {
      return await api.get<AIModelConfig>(`/ai/model-configs/agent/${agentId}`)
    } catch (error) {
      console.error('Error getting model config:', error)
      throw error
    }
  },

  createModelConfig: async (payload: {
    ai_model_id: number
    agent_id: string
    name?: string
    parameters: Record<string, any>
    is_active?: boolean
  }): Promise<AIModelConfig> => {
    if (!payload.agent_id) {
      throw new Error('Agent ID is required')
    }
    try {
      return await api.post<AIModelConfig>('/ai/model-configs', payload)
    } catch (error) {
      console.error('Error creating model config:', error)
      throw error
    }
  },

  updateModelConfig: async (
    id: number,
    payload: {
      ai_model_id: number
      name?: string
      parameters: Record<string, any>
      is_active?: boolean
    }
  ): Promise<AIModelConfig> => {
    try {
      return await api.put<AIModelConfig>(`/ai/model-configs/${id}`, payload)
    } catch (error) {
      console.error('Error updating model config:', error)
      throw error
    }
  },

  deleteAgentModelConfigs: async (agentId: string): Promise<void> => {
    try {
      return await api.delete(`/ai/model-configs/agent/${agentId}`)
    } catch (error) {
      console.error('Error deleting agent model configs:', error)
      throw error
    }
  },

  getPlatformDefaultModelConfig: async (): Promise<AIModelConfig> => {
    try {
      const data = await api.get<AIModelConfig>('/ai/model-configs/default')
      return data
    } catch (error) {
      console.error('Error getting platform default model config:', error)
      throw error
    }
  },
}
