import { api } from './api'

export interface ProviderParamDefinition {
  // Generic definition that can support number, bool, enum, and range (via min/max/step)
  type: 'number' | 'bool' | 'enum' | 'range'
  default?: any
  description?: string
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
  is_active: boolean
  is_enabled: boolean
  provider_name?: string
  created_at?: string
  updated_at?: string
}

export const AIModelsAPI = {
  getModels: async (): Promise<AIModel[]> => {
    const path = '/ai/models'
    const data = await api.get<AIModel[]>(path)
    return Array.isArray(data) ? data : []
  },

  getProviders: async (): Promise<AIProvider[]> => {
    const path = '/ai/providers'
    const data = await api.get<AIProvider[]>(path)
    return Array.isArray(data) ? data : []
  },
}
