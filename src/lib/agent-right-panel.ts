/**
 * Shared IDs for the agent right panel tabs (personality, general, intro, ai-model, voice-vibe,
 * survey-monkey).
 * Stored in user preference agent_right_panel_open when panel is open; removed when closed.
 */
import { AGENT_SETTINGS_TAB_IDS } from '@/lib/agent-settings-tabs'

export const AGENT_RIGHT_PANEL_IDS = AGENT_SETTINGS_TAB_IDS

export const DEFAULT_AGENT_RIGHT_PANEL_ID = 'intro' as const

export type AgentRightPanelId = (typeof AGENT_RIGHT_PANEL_IDS)[number]

export function isAgentRightPanelId(value: unknown): value is AgentRightPanelId {
  return typeof value === 'string' && AGENT_RIGHT_PANEL_IDS.includes(value as AgentRightPanelId)
}
