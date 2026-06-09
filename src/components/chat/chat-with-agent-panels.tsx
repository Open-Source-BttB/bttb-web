'use client'

import AgentRightPanels from '@/components/admin/agents/agent-right-panels'
import ChatBreadcrumbs from '@/components/chat/chat-breadcrumbs'
import { Agent } from '@/components/chat/types'
import SplitRightPanelLayout from '@/components/layout/split-right-panel-layout'
import { useAgentRightPanelOpen } from '@/hooks'
import { DEFAULT_AGENT_RIGHT_PANEL_ID } from '@/lib/agent-right-panel'
import { Item } from '@/lib/assistant'
import { PanelRightOpen } from 'lucide-react'
import { useEffect, useState } from 'react'
import Assistant from './assistant-component'

interface ChatWithAgentPanelsProps {
  conversationId: string
  agentId: string
  chatItems: Item[]
  agent: Agent
  showBreadcrumbs: boolean
  conversationName?: string
  showStockBreadcrumbLink?: boolean
  /**
   * Used only to decide whether to render the floating Open Panels button
   * on pages where the breadcrumbs bar is hidden (e.g. special agents like
   * `librarian`). The right panel itself is available to all users;
   * read/edit permissions are enforced inside the panel.
   */
  isAdminOrAbove: boolean
}

export default function ChatWithAgentPanels({
  conversationId,
  agentId,
  chatItems,
  agent,
  showBreadcrumbs,
  conversationName,
  showStockBreadcrumbLink,
  isAdminOrAbove,
}: ChatWithAgentPanelsProps) {
  const [panelState, setPanelState, isPanelStateResolved] = useAgentRightPanelOpen({
    consumeNextChatPanel: true,
  })
  const isPanelsOpen = panelState !== null
  const showOpenPanelsButton = isPanelStateResolved && !isPanelsOpen
  const [currentAgent, setCurrentAgent] = useState(agent)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!window.matchMedia('(max-width: 1023px)').matches) return
    window.scrollTo(0, 0)
  }, [conversationId])

  const handleOpenPanels = () => setPanelState(panelState ?? DEFAULT_AGENT_RIGHT_PANEL_ID)

  const openPanelsButton = (
    <button
      type="button"
      onClick={handleOpenPanels}
      aria-label="Open Panels"
      className="inline-flex h-9 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      <PanelRightOpen className="h-4 w-4" />
      <span className="hidden sm:inline">Open Panels</span>
    </button>
  )

  // When breadcrumbs are hidden (e.g. librarian chats), there is no header
  // bar to host the Open Panels button. Show a floating top-right button
  // for super-admins (and above) only, per product requirement.
  const showFloatingOpenButton =
    !showBreadcrumbs && showOpenPanelsButton && isAdminOrAbove

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden max-lg:overscroll-none">
      <SplitRightPanelLayout
        isOpen={isPanelsOpen}
        deferOpenState={!isPanelStateResolved}
        left={
          <div className="chat-left-column relative flex min-h-0 flex-1 flex-col overflow-hidden">
            {showBreadcrumbs ? (
              <ChatBreadcrumbs
                agent={currentAgent}
                conversationName={conversationName}
                showStockBreadcrumbLink={showStockBreadcrumbLink}
                backHref={`/agents/${agentId}`}
                rightActions={showOpenPanelsButton ? openPanelsButton : null}
              />
            ) : null}
            <Assistant
              conversationId={conversationId}
              agentId={agentId}
              chatItems={chatItems}
              agent={currentAgent}
            />
            {showFloatingOpenButton ? (
              <div className="pointer-events-none absolute top-3 right-3 z-30">
                <div className="pointer-events-auto">{openPanelsButton}</div>
              </div>
            ) : null}
          </div>
        }
        right={
          <AgentRightPanels
            agent={currentAgent}
            onClose={() => setPanelState(null)}
            onAgentSaved={setCurrentAgent}
            initialSection={panelState ?? DEFAULT_AGENT_RIGHT_PANEL_ID}
            onSectionChange={(id) => setPanelState(id)}
            showNewThreadButton
            introPreviewChatAttached
          />
        }
      />
    </div>
  )
}
