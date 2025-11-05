export enum ChatMode {
  Conversation = 'conversation',
  PushToTalk = 'push-to-talk',
  Text = 'text',
  PushToTalkToText = 'ptt-to-text',
  MultiMode = 'multi',
}

export const ChatModeLabels: Record<ChatMode, string> = {
  [ChatMode.Conversation]: 'Conversation',
  [ChatMode.PushToTalk]: 'Push-to-Talk',
  [ChatMode.Text]: 'Text',
  [ChatMode.PushToTalkToText]: 'PTT-to-Text',
  [ChatMode.MultiMode]: 'Multi-Mode',
}

export enum ConversationMode {
  Conversation = 'conversation',
  PushToTalk = 'push-to-talk',
}

export interface ParameterConfig {
  type?: 'number' | 'boolean' | 'string'
  min?: number
  max?: number
  step?: number
  default?: number | boolean | string | null
  description?: string
  options?: string[]
}

export interface Parameters {
  [key: string]: ParameterConfig
}

export type ParameterValue = number | boolean | string | null
export interface ParametersValue {
  [key: string]: ParameterValue
}
export interface LLM {
  id: number
  provider: string
  model_name: string
  model_id: string
  description: string
  parameters: Parameters
  parameters_value?: ParametersValue
  is_active: boolean
  created_at: string
  updated_at: string
}

export type LLMConfig = {
  model_id: string
  model_name: string
  provider: string
  parameters_value: ParametersValue
}

export type Agent = {
  id: string
  name: string
  user_id: string
  is_stock: boolean
  is_marketplace: boolean
  is_public: boolean
  description: string
  personality?: string
  llm_config?: LLMConfig | null
  created_at: string
}

export type ChatFolder = {
  id: string
  user_id: string
  agent_id: Agent['id']
  name: string
  parent_id: string | null
  created_at: string
  updated_at: string
}

export type FolderContent = {
  folders: ChatFolder[]
  conversations: ChatConversation[]
}

export type FolderPathItem = {
  id: ChatFolder['id'] | null
  name: ChatFolder['name'] | null
}

export type ChatConversation = {
  id: string
  agent_id: Agent['id']
  user_id: string
  name: string
  folder_id?: string | null
  created_at: string
  updated_at: string
  agent: Agent
}

export type ChatMessage = {
  id: string
  user_id: string
  conversation_id: ChatConversation['id']
  role: 'user' | 'assistant'
  content: string
  token_count?: number
  created_at: string
  updated_at: string
  metadata: any
}

export type Memory = {
  id: string
  user_id: string
  agent_id: string
  conversation_id: string
  text: string
  created_at: string
  updated_at: string
}

export type BaseModeProps = {
  conversationId: string
  agentId: string
  onSendText: (text: string, wasAddedToChat?: boolean) => Promise<void> | void
  assistantMessage?: string | null
  setAssistantMessage?: (message: string | null) => void
  // Optional hooks for voice-chat incremental save flows
  appendToUserMessages?: (text: string) => void
  saveVoiceChatMessage?: (text: string, role: 'user' | 'assistant') => Promise<void> | void
  onOpenChangeMode?: () => void
}

export type RealtimeSessionResponse = {
  client_secret: {
    expires_at: number
    value: string
  }
  expires_at: number
  id: string
  include: any | null
  input_audio_format: string
  input_audio_noise_reduction: any | null
  input_audio_transcription: any | null
  instructions: string
  max_response_output_tokens: string
  modalities: string[]
  model: string
  object: string
  output_audio_format: string
  prompt: any | null
  speed: number
  temperature: number
  tool_choice: string
  tools: any[]
  tracing: any | null
  turn_detection: {
    create_response: boolean
    interrupt_response: boolean
    prefix_padding_ms: number
    silence_duration_ms: number
    threshold: number
    type: string
  }
  voice: string
}
