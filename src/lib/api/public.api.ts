import type { Agent, ChatConversation } from '@/components/chat/types'
import { config } from '@/config/environment'
import type { ChatInput, Item, MessageItem, ReasoningItem } from '../assistant'
import type { SSEData } from './api'
import type { RealtimeSessionParams } from './chat.api'

/**
 * Public guest trial chat API — see docs/public-guest-chat-api.md
 *
 * Uses `guest_token` cookie (credentials: include). No login required.
 */

const USE_MOCK = process.env.NEXT_PUBLIC_PUBLIC_CHAT_MOCK === 'true'

type PublicErrorPayload = {
	error?: string
	message?: string
	limit?: string
}

function throwIfPublicTrialLimit(
	res: Response,
	payload: PublicErrorPayload,
): void {
	if (res.status === 429 && payload.error === 'trial_limit_reached') {
		throw new PublicTrialLimitError({
			message:
				payload.message ||
				"You've reached the trial message limit. Create an account to continue.",
			limit: payload.limit,
		})
	}
}

async function publicJsonRequest<T>(
	path: string,
	options: { method?: string; body?: unknown } = {},
): Promise<T> {
	const baseURL = config.api.url
	const { method = 'GET', body } = options

	const res = await fetch(`${baseURL}${path}`, {
		method,
		credentials: 'include',
		headers: body != null ? { 'Content-Type': 'application/json' } : undefined,
		body: body != null ? JSON.stringify(body) : undefined,
	})

	if (!res.ok) {
		let payload: PublicErrorPayload = {}
		try {
			payload = await res.json()
		} catch {
			// ignore
		}
		throwIfPublicTrialLimit(res, payload)
		throw new Error(
			payload.message ||
				payload.error ||
				`Request failed with status ${res.status}`,
		)
	}

	return res.json() as Promise<T>
}

export class PublicTrialLimitError extends Error {
	limit: 'exchanges' | 'tokens'

	constructor(payload: { message: string; limit?: string }) {
		super(payload.message)
		this.name = 'PublicTrialLimitError'
		this.limit = payload.limit === 'tokens' ? 'tokens' : 'exchanges'
	}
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

function processSSEBuffer(
	buffer: string,
	onMessage: (data: SSEData) => void,
): { remaining: string; done: boolean } {
	const lines = buffer.split('\n')
	const remaining = lines.pop() || ''

	for (const line of lines) {
		const trimmedLine = line.trim()
		if (!trimmedLine) continue

		if (trimmedLine.startsWith('data: ')) {
			const dataString = trimmedLine.substring(6).trim()
			if (!dataString) continue
			if (dataString === '[DONE]') {
				return { remaining: '', done: true }
			}
			try {
				const parsed = JSON.parse(dataString)
				if (parsed && (parsed.event !== undefined || parsed.data !== undefined)) {
					onMessage(parsed)
				} else {
					onMessage({ data: parsed })
				}
			} catch {
				// ignore non-JSON
			}
		}
	}

	return { remaining, done: false }
}

async function readPublicSSEStream(
	body: ReadableStream<Uint8Array>,
	onMessage: (data: SSEData) => void,
): Promise<void> {
	const reader = body.getReader()
	const decoder = new TextDecoder()
	let buffer = ''

	while (true) {
		const { done, value } = await reader.read()
		if (done) break
		buffer += decoder.decode(value, { stream: true })
		const result = processSSEBuffer(buffer, onMessage)
		buffer = result.remaining
		if (result.done) return
	}

	processSSEBuffer(buffer, onMessage)
}

function mockAgent(id: string): Agent {
	return {
		id,
		name: 'Trial Agent',
		creator_id: 'system',
		is_stock: true,
		is_marketplace: false,
		is_public: true,
		description: 'A public agent available without sign-up.',
		intro: "Hi there! I'm here to help. Feel free to ask me anything.",
		intro_options: [
			{
				text: 'Tell me about yourself',
				label: 'About',
				prompt: 'Tell me about yourself and what you can help with.',
			},
		],
		created_at: new Date().toISOString(),
		ai_model_config: {} as Agent['ai_model_config'],
	}
}

function mockStreamChat(
	input: ChatInput,
	onMessage: (data: SSEData) => void,
): Promise<void> {
	return new Promise((resolve) => {
		const userText = input.text || 'Hello'
		const response = `Thanks for trying our public agent! You said: "${userText}"\n\nSign up for a free account to continue the full experience.`

		let index = 0
		const interval = setInterval(() => {
			if (index < response.length) {
				const delta = response.slice(index, index + 3)
				index += 3
				onMessage({ event: 'response.output_text.delta', data: { delta } })
			} else {
				clearInterval(interval)
				onMessage({ event: 'response.completed', data: { ok: true } })
				resolve()
			}
		}, 20)
	})
}

export const PublicAPI = {
	/** Returns the server-configured demo agent for guest trial chat. */
	getDemoAgent: async (): Promise<Agent> => {
		if (USE_MOCK) return mockAgent('mock-trial-agent')
		return publicJsonRequest<Agent>('/public/agent')
	},

	/** @deprecated Use getDemoAgent — API returns a single demo agent. */
	resolveTrialAgent: async (): Promise<Agent> => PublicAPI.getDemoAgent(),

	startRealtimeSession: async (
		sessionData: RealtimeSessionParams,
	): Promise<{ value: string }> => {
		if (USE_MOCK) return { value: 'mock-public-realtime-token' }
		return publicJsonRequest<{ value: string }>('/public/audio/realtime/session', {
			method: 'POST',
			body: sessionData,
		})
	},

	createConversation: async (
		agentId: string,
		name?: string,
	): Promise<ChatConversation> => {
		if (USE_MOCK) {
			return {
				id: 'mock-conversation-id',
				agent_id: agentId,
				user_id: '',
				name: name || 'Guest trial',
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),
				agent: mockAgent(agentId),
			}
		}
		return publicJsonRequest<ChatConversation>('/public/conversations', {
			method: 'POST',
			body: {
				agent_id: agentId,
				name,
				metadata: {},
			},
		})
	},

	saveMessage: async (
		conversationId: string,
		data: {
			role: 'user' | 'assistant'
			content: string
			metadata?: Record<string, unknown>
		},
	): Promise<IChatMessage> => {
		if (USE_MOCK) {
			return {
				id: Date.now(),
				conversation_id: conversationId,
				role: data.role,
				content: data.content,
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),
			}
		}
		const saved = await publicJsonRequest<{
			id: number
			guest_conversation_id: string
			role: 'user' | 'assistant'
			content: string
			created_at: string
			updated_at: string
		}>(`/public/conversations/${conversationId}/save-message`, {
			method: 'POST',
			body: data,
		})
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
		if (USE_MOCK) return []
		const response = await publicJsonRequest<IChatMessage[]>(
			`/public/conversations/${conversationId}/messages`,
		)
		return mapApiMessagesToItems(response)
	},

	turnResponse: async (
		conversationId: string,
		input: ChatInput,
		onMessage: (data: SSEData) => void,
	): Promise<void> => {
		if (USE_MOCK) {
			return mockStreamChat(input, onMessage)
		}

		const baseURL = config.api.url
		const url = `${baseURL}/public/conversations/${conversationId}/turn-response`

		const res = await fetch(url, {
			method: 'POST',
			credentials: 'include',
			headers: {
				Accept: 'text/event-stream',
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(input),
		})

		if (!res.ok) {
			let payload: { error?: string; message?: string; limit?: string } = {}
			try {
				payload = await res.json()
			} catch {
				// ignore
			}
			throwIfPublicTrialLimit(res, payload)
			throw new Error(
				payload.message || payload.error || `Request failed with status ${res.status}`,
			)
		}

		const contentType = res.headers.get('content-type') || ''
		if (!contentType.includes('text/event-stream')) {
			const text = await res.text()
			processSSEBuffer(text, onMessage)
			return
		}

		const body = res.body
		if (!body) return
		await readPublicSSEStream(body, onMessage)
	},
}
