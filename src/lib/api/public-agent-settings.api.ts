import type { AIModel, AIModelConfig, AIProvider } from '@/components/ai/types'
import type {
	AgentAudioProfileResponse,
	AgentVibe,
	AgentVoice,
} from '@/lib/api/agent-audio.api'
import {
	IntegrationAPI,
	type SurveyMonkeyAgentSurvey,
} from '@/lib/api/integration.api'
import { api } from '@/lib/api/api'
import { wrapPublicApiCall } from '@/lib/api/public-api-error'

/**
 * Read-only agent settings for public guest chat.
 * Backend routes — see docs/public-guest-chat-api.md § Guest agent settings (read-only).
 */
export const PublicAgentSettingsAPI = {
	getModelConfig: async (agentId: string): Promise<AIModelConfig> =>
		wrapPublicApiCall(() =>
			api.get<AIModelConfig>(`/public/ai/model-configs/agent/${agentId}`),
		),

	getModels: async (): Promise<AIModel[]> =>
		wrapPublicApiCall(() => api.get<AIModel[]>('/public/ai/models')),

	getProviders: async (): Promise<AIProvider[]> =>
		wrapPublicApiCall(() => api.get<AIProvider[]>('/public/ai/providers')),

	getPlatformDefaultModelConfig: async (): Promise<AIModelConfig> =>
		wrapPublicApiCall(() =>
			api.get<AIModelConfig>('/public/ai/model-configs/default'),
		),

	getAudioProfile: async (agentId: string): Promise<AgentAudioProfileResponse> =>
		wrapPublicApiCall(() =>
			api.get<AgentAudioProfileResponse>(
				`/public/agents/${agentId}/audio-profile`,
			),
		),

	listVoices: async (): Promise<AgentVoice[]> =>
		wrapPublicApiCall(() => api.get<AgentVoice[]>('/public/agent-voices')),

	listVibes: async (): Promise<AgentVibe[]> =>
		wrapPublicApiCall(() => api.get<AgentVibe[]>('/public/agent-vibes')),

	/** Same path as logged-in app — backend allows unauthenticated read for demo agent. */
	getSurveyMonkeyAgentSurvey: async (
		agentId: string,
	): Promise<SurveyMonkeyAgentSurvey | null> => {
		try {
			return await IntegrationAPI.getSurveyMonkeyAgentSurvey(agentId)
		} catch {
			return null
		}
	},
}
