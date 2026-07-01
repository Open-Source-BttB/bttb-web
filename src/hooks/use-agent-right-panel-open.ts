'use client'

import {
  DEFAULT_AGENT_RIGHT_PANEL_ID,
  isAgentRightPanelDesktopViewport,
  type AgentRightPanelId,
} from '@/lib/agent-right-panel'
import { consumeNextChatAgentRightPanel } from '@/lib/agent-right-panel-session'
import { useCallback, useEffect, useRef, useState } from 'react'

interface UseAgentRightPanelOpenOptions {
  consumeNextChatPanel?: boolean
  openOnDesktopByDefault?: boolean
}

function resolveInitialPanelState(
  consumeNextChatPanel: boolean,
  openOnDesktopByDefault: boolean
): AgentRightPanelId | null {
  if (consumeNextChatPanel) {
    const fromSession = consumeNextChatAgentRightPanel()
    if (fromSession) return fromSession
  }

  if (openOnDesktopByDefault && isAgentRightPanelDesktopViewport()) {
    return DEFAULT_AGENT_RIGHT_PANEL_ID
  }

  return null
}

/**
 * Open state and last-viewed panel for the agent right panel.
 *
 * Default: closed on mobile; open on desktop (`lg` / 1024px+) with the intro tab.
 * Pass `openOnDesktopByDefault: false` to keep it collapsed on desktop too.
 *
 * Special-case: when navigating from the agent conversation list → chat page,
 * the list page can store the currently active tab in session storage and the chat page
 * will consume it once to open the right panel on the same tab.
 *
 * Returns `[panelId, setPanelId, isResolved]`. Pass `deferOpenState={!isResolved}`
 * to `SplitRightPanelLayout` to avoid a desktop open flash on reload.
 */
export function useAgentRightPanelOpen(
  options: UseAgentRightPanelOpenOptions = {}
): [AgentRightPanelId | null, (panelIdOrNull: AgentRightPanelId | null) => void, boolean] {
  const { consumeNextChatPanel = false, openOnDesktopByDefault = true } = options
  const [panelState, setPanelState] = useState<AgentRightPanelId | null>(null)
  const [isResolved, setIsResolved] = useState(false)
  const didInitializeRef = useRef(false)

  useEffect(() => {
    if (didInitializeRef.current) return
    didInitializeRef.current = true
    setPanelState(resolveInitialPanelState(consumeNextChatPanel, openOnDesktopByDefault))
    setIsResolved(true)
  }, [consumeNextChatPanel, openOnDesktopByDefault])

  const setState = useCallback((panelIdOrNull: AgentRightPanelId | null) => {
    setPanelState(panelIdOrNull)
  }, [])

  return [panelState, setState, isResolved]
}
