import {
	ChartBarIcon,
	ChatBubbleBottomCenterTextIcon,
	Cog6ToothIcon,
	CpuChipIcon,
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
]

export function isAgentSettingsTabId(value: unknown): value is AgentSettingsTabId {
	return (
		typeof value === 'string' &&
		(AGENT_SETTINGS_TAB_IDS as readonly string[]).includes(value)
	)
}

