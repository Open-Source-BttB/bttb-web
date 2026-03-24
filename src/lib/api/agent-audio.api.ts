import { config } from '@/config/environment'
import { api } from './api'

export const DEFAULT_VOICE_PROVIDER = 'openai'

export interface AgentVoice {
  id: string
  provider_name: string
  code: string
  label: string
  supports_response: boolean
  supports_stt: boolean
  gender_hint: string | null
  sample_audio_path: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AgentVibe {
  id: string
  name: string
  prompt: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ResolvedVoiceMode {
  agent_id: string
  mode: 'response' | 'stt'
  provider_name: string
  requested_voice_code: string | null
  resolved_voice_code: string
  fallback_used: boolean
  vibe_prompt: string | null
}

export interface AgentAudioProfile {
  agent_id: string
  response_voice_id: string
  stt_voice_id: string
  vibe_text?: string | null
  created_at: string
  updated_at: string
  response_voice?: AgentVoice
  stt_voice?: AgentVoice
}

export interface AgentAudioProfileResponse {
  agent_id: string
  profile: AgentAudioProfile | null
  resolved_response: ResolvedVoiceMode
  resolved_stt: ResolvedVoiceMode
}

export type CreateAgentVibePayload = {
  name: string
  prompt?: string
  is_active?: boolean
}

export type PatchAgentVibePayload = {
  name?: string
  prompt?: string
  is_active?: boolean
}

export type UpsertAgentAudioProfilePayload = {
  provider_name?: string
  voice: string
  /** Omit to leave stored vibe text unchanged; send "" to clear */
  vibe_text?: string
}

function buildApiBaseUrl(): string {
  const base = config.api.url.replace(/\/$/, '')
  return base
}

export const AgentAudioAPI = {
  listVoices: async (params?: {
    provider_name?: string
    include_inactive?: boolean
  }): Promise<AgentVoice[]> => {
    const search = new URLSearchParams()
    if (params?.provider_name) search.set('provider_name', params.provider_name)
    if (params?.include_inactive) search.set('include_inactive', 'true')
    const qs = search.toString()
    const path = qs ? `/agent-voices?${qs}` : '/agent-voices'
    return api.get<AgentVoice[]>(path)
  },

  listVibes: async (params?: { include_inactive?: boolean }): Promise<AgentVibe[]> => {
    const search = new URLSearchParams()
    if (params?.include_inactive) search.set('include_inactive', 'true')
    const qs = search.toString()
    const path = qs ? `/agent-vibes?${qs}` : '/agent-vibes'
    return api.get<AgentVibe[]>(path)
  },

  getVibe: async (id: string): Promise<AgentVibe> => {
    return api.get<AgentVibe>(`/agent-vibes/${id}`)
  },

  createVibe: async (body: CreateAgentVibePayload): Promise<AgentVibe> => {
    return api.post<AgentVibe>('/agent-vibes', body)
  },

  patchVibe: async (id: string, body: PatchAgentVibePayload): Promise<AgentVibe> => {
    return api.patch<AgentVibe>(`/agent-vibes/${id}`, body)
  },

  deleteVibe: async (id: string): Promise<void> => {
    await api.delete(`/agent-vibes/${id}`)
  },

  getAudioProfile: async (agentId: string): Promise<AgentAudioProfileResponse> => {
    return api.get<AgentAudioProfileResponse>(`/agents/${agentId}/audio-profile`)
  },

  putAudioProfile: async (
    agentId: string,
    body: UpsertAgentAudioProfilePayload
  ): Promise<AgentAudioProfile> => {
    return api.put<AgentAudioProfile>(`/agents/${agentId}/audio-profile`, body)
  },

  /**
   * Absolute URL for static sample playback (may 404). Prefer fetchVoiceSampleBlob in UI.
   */
  getVoiceSampleUrl: (code: string, providerName?: string): string => {
    const search = new URLSearchParams()
    if (providerName && providerName !== DEFAULT_VOICE_PROVIDER) {
      search.set('provider_name', providerName)
    }
    const qs = search.toString()
    const path = qs
      ? `/audio/voices/${encodeURIComponent(code)}/sample?${qs}`
      : `/audio/voices/${encodeURIComponent(code)}/sample`
    return `${buildApiBaseUrl()}${path}`
  },

  /**
   * Speech preview: sends current voice + optional vibe + agent for resolution context.
   * Use unsaved UI state so preview matches what will be saved.
   */
  previewTts: async (params: {
    text: string
    agent_id: string
    voice: string
    /** Draft vibe copy; omit or empty to use saved profile vibe_text */
    vibe_text?: string | null
    provider_name?: string
    format?: 'wav' | 'mp3'
  }): Promise<Blob> => {
    const payload: Record<string, unknown> = {
      text: params.text,
      agent_id: params.agent_id,
      voice: params.voice,
      provider_name: params.provider_name ?? DEFAULT_VOICE_PROVIDER,
      format: params.format ?? 'wav',
    }
    if (params.vibe_text != null && params.vibe_text.trim() !== '') {
      payload.vibe_text = params.vibe_text.trim()
    }
    const format = params.format ?? 'wav'
    const accept = format === 'mp3' ? 'audio/mpeg' : 'audio/wav'
    const arrayBuffer = await api.post<ArrayBuffer>('/audio/tts/preview', payload, {
      responseType: 'arraybuffer',
      headers: {
        'Content-Type': 'application/json',
        Accept: accept,
      },
    })
    return new Blob([arrayBuffer], { type: accept })
  },
}

/**
 * Fetch voice sample audio with cookies (for cross-origin API host).
 */
export async function fetchVoiceSampleBlob(
  code: string,
  providerName?: string
): Promise<Blob | null> {
  if (typeof window === 'undefined') return null
  const url = AgentAudioAPI.getVoiceSampleUrl(code, providerName)
  const res = await fetch(url, { credentials: 'include' })
  if (!res.ok) return null
  return res.blob()
}
