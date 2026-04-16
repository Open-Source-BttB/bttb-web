'use client'

import type { AgentRightPanelId } from '@/lib/agent-right-panel'
import { consumeNextChatAgentRightPanel } from '@/lib/agent-right-panel-session'
import { useCallback, useMemo, useState } from 'react'

interface UseAgentRightPanelOpenOptions {
	consumeNextChatPanel?: boolean
}

/**
 * Open state and last-viewed panel for the agent right panel.
 *
 * Default behavior: closed (null). UIs should open with `intro` explicitly.
 *
 * Special-case: when navigating from the agent conversation list → chat page,
 * the list page can store the currently active tab in session storage and the chat page
 * will consume it once to open the right panel on the same tab.
 */
export function useAgentRightPanelOpen(options: UseAgentRightPanelOpenOptions = {}): [
	AgentRightPanelId | null,
	(panelIdOrNull: AgentRightPanelId | null) => void,
] {
	const { consumeNextChatPanel = false } = options
	const initialFromSession = useMemo(() => {
		if (!consumeNextChatPanel) return null
		return consumeNextChatAgentRightPanel()
	}, [consumeNextChatPanel])
	const [panelState, setPanelState] = useState<AgentRightPanelId | null>(initialFromSession)

	const setState = useCallback((panelIdOrNull: AgentRightPanelId | null) => {
		setPanelState(panelIdOrNull)
	}, [])

	return [panelState, setState]
}
