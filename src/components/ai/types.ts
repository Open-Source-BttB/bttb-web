export type ParamType = 'number' | 'bool' | 'enum' | 'range'

export interface ProviderParamDefinition {
  // Mirrors API with optional constraints
  type: ParamType
  default?: any
  description?: string
  min?: number
  max?: number
  step?: number
  options?: string[]
}

export interface ProviderParamMap {
  [paramName: string]: ProviderParamDefinition
}

export interface AIProvider {
  id: number
  provider_name: string
  parameters: ProviderParamMap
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
}

export interface AgentModelConfig {
  id?: number
  ai_model_id: number
  agent_id: string
  name?: string
  parameters: Record<string, any>
  is_active?: boolean
}

export interface AgentWithModelConfig {
  id: string
  name: string
  description?: string
  ai_model_config?: AgentModelConfig
}
