export type VideoMilestoneEvent =
	| 'ready'
	| 'start'
	| 'play'
	| 'pause'
	| '25'
	| '50'
	| '75'
	| 'complete'

export type VideoProgressEvent =
	| 'ready'
	| 'start'
	| 'q_25'
	| 'q_50'
	| 'q_75'
	| 'complete'

interface MapMilestoneOptions {
	includeReady?: boolean
}

/**
 * Maps player-level milestones to backend progress events.
 * `play` is treated as `start` and deduplicated by callers.
 */
export function mapMilestoneToProgressEvent (
	event: VideoMilestoneEvent,
	options: MapMilestoneOptions = {},
): VideoProgressEvent | null {
	const { includeReady = false } = options

	if (event === 'ready') {
		return includeReady ? 'ready' : null
	}

	if (event === 'start' || event === 'play') {
		return 'start'
	}

	if (event === 'pause') {
		return null
	}

	switch (event) {
		case '25':
			return 'q_25'
		case '50':
			return 'q_50'
		case '75':
			return 'q_75'
		case 'complete':
			return 'complete'
		default:
			return null
	}
}

function getScopeKey(scope: string, videoId: string): string {
	return `${scope}:${videoId}::sent`
}

function getSentSet(scope: string, videoId: string): Set<VideoProgressEvent> {
	if (typeof window === 'undefined') {
		return new Set<VideoProgressEvent>()
	}

	const key = getScopeKey(scope, videoId)
	const existing = (window as any)[key]
	if (existing instanceof Set) {
		return existing
	}

	const next = new Set<VideoProgressEvent>()
	;(window as any)[key] = next
	return next
}

export function shouldSendProgressEvent (
	scope: string,
	videoId: string,
	event: VideoProgressEvent,
): boolean {
	const sent = getSentSet(scope, videoId)
	return !sent.has(event)
}

export function markProgressEventSent (
	scope: string,
	videoId: string,
	event: VideoProgressEvent,
): void {
	const sent = getSentSet(scope, videoId)
	sent.add(event)
}
