import type { AgentRightPanelId } from '@/lib/agent-right-panel'
import { isAgentRightPanelId } from '@/lib/agent-right-panel'

const NEXT_CHAT_PANEL_KEY = 'agent_right_panel_next_chat'

export function setNextChatAgentRightPanel(panelIdOrNull: AgentRightPanelId | null) {
	if (typeof window === 'undefined') return
	try {
		if (panelIdOrNull === null) {
			window.sessionStorage.removeItem(NEXT_CHAT_PANEL_KEY)
			return
		}
		window.sessionStorage.setItem(NEXT_CHAT_PANEL_KEY, panelIdOrNull)
	} catch {}
}

/**
 * Reads and consumes the pending panel id for the next chat page load.
 * Returns null when none is set or value is invalid.
 */
export function consumeNextChatAgentRightPanel(): AgentRightPanelId | null {
	if (typeof window === 'undefined') return null
	try {
		const raw = window.sessionStorage.getItem(NEXT_CHAT_PANEL_KEY)
		window.sessionStorage.removeItem(NEXT_CHAT_PANEL_KEY)
		return isAgentRightPanelId(raw) ? raw : null
	} catch {
		return null
	}
}

