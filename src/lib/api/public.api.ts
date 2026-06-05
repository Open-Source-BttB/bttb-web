import type { Agent, ChatConversation } from '@/components/chat/types'
import type { ChatInput, Item, MessageItem, ReasoningItem } from '../assistant'
import { api, type SSEData } from './api'
import { fetchAgentTtsStreamBlob, type TextToSpeechParams } from './tts.api'
import type { RealtimeSessionParams } from './chat.api'
import {
	PublicTrialLimitError,
	wrapPublicApiCall,
} from './public-api-error'

export { PublicTrialLimitError } from './public-api-error'

/**
 * Public guest trial chat API — see docs/public-guest-chat-api.md
 *
 * Uses `guest_token` cookie via the shared ApiClient (`credentials: include`).
 */
export const PublicAPI = {
	/** Returns the server-configured demo agent for guest trial chat. */
	getDemoAgent: async (): Promise<Agent> =>
		wrapPublicApiCall(() => api.get<Agent>('/public/agent')),

	/** @deprecated Use getDemoAgent — API returns a single demo agent. */
	resolveTrialAgent: async (): Promise<Agent> => PublicAPI.getDemoAgent(),

	startRealtimeSession: async (
		sessionData: RealtimeSessionParams,
	): Promise<{ value: string }> =>
		wrapPublicApiCall(() =>
			api.post<{ value: string }>('/public/audio/realtime/session', sessionData),
		),

	createConversation: async (
		agentId: string,
		name?: string,
	): Promise<ChatConversation> =>
		wrapPublicApiCall(() =>
			api.post<ChatConversation>('/public/conversations', {
				agent_id: agentId,
				name,
				metadata: {},
			}),
		),

	saveMessage: async (
		conversationId: string,
		data: {
			role: 'user' | 'assistant'
			content: string
			metadata?: Record<string, unknown>
		},
	): Promise<IChatMessage> => {
		const saved = await wrapPublicApiCall(() =>
			api.post<{
				id: number
				guest_conversation_id: string
				role: 'user' | 'assistant'
				content: string
				created_at: string
				updated_at: string
			}>(`/public/conversations/${conversationId}/save-message`, data),
		)
		return {
			id: saved.id,
			conversation_id: saved.guest_conversation_id,
			role: saved.role,
			content: saved.content,
			created_at: saved.created_at,
			updated_at: saved.updated_at,
		}
	},

	getMessages: async (conversationId: string): Promise<Item[]> => {
		const response = await wrapPublicApiCall(() =>
			api.get<IChatMessage[]>(`/public/conversations/${conversationId}/messages`),
		)
		return mapApiMessagesToItems(response)
	},

	turnResponse: async (
		conversationId: string,
		input: ChatInput,
		onMessage: (data: SSEData) => void,
	): Promise<void> =>
		wrapPublicApiCall(() =>
			api.stream(
				`/public/conversations/${conversationId}/turn-response`,
				input,
				{},
				onMessage,
			),
		),

	textToSpeech: async (data: TextToSpeechParams): Promise<Blob> =>
		wrapPublicApiCall(() =>
			fetchAgentTtsStreamBlob('/public/audio/tts/stream', data),
		),
}

interface IChatMessage {
	id: number
	conversation_id: string
	role: 'user' | 'assistant'
	content: string
	error?: string
	reasoning?: string | null
	created_at: string
	updated_at: string
}

function persistedReasoningToText(value: unknown): string | null {
	if (value == null) return null
	if (typeof value === 'string') {
		const t = value.trim()
		return t.length > 0 ? t : null
	}
	if (typeof value === 'object' && value !== null && 'text' in value) {
		const text = (value as { text?: unknown }).text
		if (typeof text === 'string') {
			const t = text.trim()
			return t.length > 0 ? t : null
		}
	}
	return null
}

function mapApiMessagesToItems(messages: IChatMessage[]): Item[] {
	const items: Item[] = []
	for (const message of messages) {
		const reasoningText = persistedReasoningToText(message.reasoning)
		if (message.role === 'assistant' && reasoningText) {
			items.push({
				type: 'reasoning',
				content: [{ type: 'summary_text', text: reasoningText }],
			} as ReasoningItem)
		}
		items.push({
			id: message.id,
			type: 'message',
			role: message.role,
			content: [
				{
					type: message.role === 'user' ? 'input_text' : 'output_text',
					text: message.content,
				},
			],
			error: message.error,
			created_at: message.created_at,
		} as MessageItem)
	}
	return items
}
