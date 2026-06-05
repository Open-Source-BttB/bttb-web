import axios from 'axios'

type PublicErrorPayload = {
	error?: string
	message?: string
	limit?: string
}

export class PublicTrialLimitError extends Error {
	limit: 'exchanges' | 'tokens'

	constructor(payload: { message: string; limit?: string }) {
		super(payload.message)
		this.name = 'PublicTrialLimitError'
		this.limit = payload.limit === 'tokens' ? 'tokens' : 'exchanges'
	}
}

function throwIfPublicTrialLimit(
	status: number,
	payload: PublicErrorPayload,
): void {
	if (status === 429 && payload.error === 'trial_limit_reached') {
		throw new PublicTrialLimitError({
			message:
				payload.message ||
				"You've reached the trial message limit. Create an account to continue.",
			limit: payload.limit,
		})
	}
}

export function rethrowPublicApiError(error: unknown): never {
	if (axios.isAxiosError(error) && error.response) {
		const payload = (error.response.data ?? {}) as PublicErrorPayload
		throwIfPublicTrialLimit(error.response.status, payload)
		throw new Error(
			payload.message ||
				payload.error ||
				error.message ||
				`Request failed with status ${error.response.status}`,
		)
	}

	if (error instanceof Error) {
		const enriched = error as Error & {
			status?: number
			payload?: PublicErrorPayload
		}
		if (enriched.status != null && enriched.payload) {
			throwIfPublicTrialLimit(enriched.status, enriched.payload)
		}
	}

	throw error
}

export async function wrapPublicApiCall<T>(fn: () => Promise<T>): Promise<T> {
	try {
		return await fn()
	} catch (error) {
		rethrowPublicApiError(error)
	}
}
