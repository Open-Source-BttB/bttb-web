export type ParamType = 'number' | 'enum' | 'range' | 'boolean' | 'bool'

export interface ProviderParamDefinition {
  // Mirrors API with optional constraints
  type: ParamType
  default?: any
  description?: string
  readonly?: boolean
  depends_on?: string[]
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
  override_parameters?: Record<string, Partial<ProviderParamDefinition>>
  is_active: boolean
  is_enabled: boolean
  provider_name?: string
}

export interface AIModelConfig {
  id?: number
  ai_model_id: number
  agent_id: string | null
  name?: string
  parameters: Record<string, any>
  is_active?: boolean
  provider_name?: string
}

export interface AgentWithModelConfig {
  id: string
  name: string
  description?: string
  ai_model_config?: AIModelConfig
}
