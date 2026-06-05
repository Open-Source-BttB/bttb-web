import {
	ChartBarIcon,
	ChatBubbleBottomCenterTextIcon,
	Cog6ToothIcon,
	CpuChipIcon,
	GlobeAltIcon,
	SparklesIcon,
	SpeakerWaveIcon,
} from '@heroicons/react/16/solid'
import { ComponentType } from 'react'

export const AGENT_SETTINGS_TAB_IDS = [
	'intro',
	'personality',
	'general',
	'ai-model',
	'voice-vibe',
	'survey-monkey',
	'guest-session',
] as const

export type AgentSettingsTabId = (typeof AGENT_SETTINGS_TAB_IDS)[number]

export interface AgentSettingsTabOption {
	id: AgentSettingsTabId
	label: string
	icon: ComponentType<{
		className?: string
		'data-slot'?: string
		'aria-hidden'?: boolean
	}>
}

/**
 * Canonical agent settings tabs (order + ids + labels + icons).
 *
 * Order requirement:
 * intro → personality → general → ai-model → voice-vibe → survey-monkey
 */
export const AGENT_SETTINGS_TAB_OPTIONS: AgentSettingsTabOption[] = [
	{ id: 'intro', label: 'Intro', icon: ChatBubbleBottomCenterTextIcon },
	{ id: 'personality', label: 'Personality', icon: SparklesIcon },
	{ id: 'general', label: 'General', icon: Cog6ToothIcon },
	{ id: 'ai-model', label: 'AI Model', icon: CpuChipIcon },
	{ id: 'voice-vibe', label: 'Voice & vibe', icon: SpeakerWaveIcon },
	{ id: 'survey-monkey', label: 'Survey Monkey', icon: ChartBarIcon },
	{ id: 'guest-session', label: 'Guest session', icon: GlobeAltIcon },
]

/** Demo-assistant-only tab; filter with `useIsDemoAgent` before showing. */
export const GUEST_SESSION_SETTINGS_TAB_ID = 'guest-session' as const

/** Tabs shown in public guest chat right panel (read-only). */
export const PUBLIC_GUEST_SETTINGS_TAB_IDS = [
	'intro',
	'personality',
	'general',
	'ai-model',
	'voice-vibe',
	'survey-monkey',
] as const satisfies readonly AgentSettingsTabId[]

export function isAgentSettingsTabId(value: unknown): value is AgentSettingsTabId {
	return (
		typeof value === 'string' &&
		(AGENT_SETTINGS_TAB_IDS as readonly string[]).includes(value)
	)
}

