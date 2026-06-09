/**
 * Shared IDs for the agent right panel tabs (personality, general, intro, ai-model, voice-vibe,
 * survey-monkey).
 * Stored in user preference agent_right_panel_open when panel is open; removed when closed.
 */
import { AGENT_SETTINGS_TAB_IDS } from '@/lib/agent-settings-tabs'

export const AGENT_RIGHT_PANEL_IDS = AGENT_SETTINGS_TAB_IDS

export const DEFAULT_AGENT_RIGHT_PANEL_ID = 'intro' as const

/** Matches Tailwind `lg` — split panel layout is side-by-side from this width. */
export const AGENT_RIGHT_PANEL_DESKTOP_MIN_WIDTH = 1024

export type AgentRightPanelId = (typeof AGENT_RIGHT_PANEL_IDS)[number]

export function isAgentRightPanelDesktopViewport(): boolean {
	if (typeof window === 'undefined') return false
	return window.matchMedia(
		`(min-width: ${AGENT_RIGHT_PANEL_DESKTOP_MIN_WIDTH}px)`,
	).matches
}

export function isAgentRightPanelId(value: unknown): value is AgentRightPanelId {
  return typeof value === 'string' && AGENT_RIGHT_PANEL_IDS.includes(value as AgentRightPanelId)
}
