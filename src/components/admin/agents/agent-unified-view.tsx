'use client'

import ConversationList from '@/components/chat/conversation-list'
import { Agent, ChatConversation, ChatFolder, FolderPathItem } from '@/components/chat/types'
import { useAgentRightPanelOpen } from '@/hooks'
import SplitRightPanelLayout from '@/components/layout/split-right-panel-layout'
import { site } from '@/config/sites'
import { DEFAULT_AGENT_RIGHT_PANEL_ID } from '@/lib/agent-right-panel'
import { PanelRightOpen } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import AgentRightPanels from './agent-right-panels'
import { setNextChatAgentRightPanel } from '@/lib/agent-right-panel-session'

interface Props {
  agent: Agent
  agentId: string
  initialPath: FolderPathItem[]
  initialFolders: ChatFolder[]
  initialConversations: ChatConversation[]
  showStockBreadcrumbLink?: boolean
}

export default function AgentUnifiedView({
  agent,
  agentId,
  initialPath,
  initialFolders,
  initialConversations,
  showStockBreadcrumbLink,
}: Props) {
  const [panelState, setPanelState, isPanelStateResolved] = useAgentRightPanelOpen({
    openOnDesktopByDefault: false,
  })
  const isSettingsOpen = panelState !== null
  const showOpenPanelsButton = isPanelStateResolved && !isSettingsOpen
  const [currentAgent, setCurrentAgent] = useState(agent)

  const effectiveShowStock =
    showStockBreadcrumbLink ?? (site.stockAgentsVisibleToNormalUsers ?? true)

  const { typeLabel, typeHref } = useMemo(() => {
    if (currentAgent.is_marketplace) {
      return { typeLabel: 'Marketplace Agents', typeHref: '/agents/marketplace' }
    }
    if (currentAgent.is_stock && !effectiveShowStock) {
      return { typeLabel: 'Your Agents', typeHref: '/agents/yours' }
    }
    if (currentAgent.is_stock) {
      return { typeLabel: 'Stock Agents', typeHref: '/agents/stock' }
    }
    return { typeLabel: 'Your Agents', typeHref: '/agents/yours' }
  }, [currentAgent.is_marketplace, currentAgent.is_stock, effectiveShowStock])

  return (
    <div className="mx-auto flex h-[calc(100dvh-64px)] min-h-0 w-full max-w-[1200px] flex-col overflow-hidden bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <div className="px-4 pt-6">
        <nav className="text-sm text-slate-500 dark:text-slate-400">
          <Link href="/agents" className="hover:underline">
            Agents
          </Link>
          <span className="mx-2">/</span>
          <Link href={typeHref} className="hover:underline">
            {typeLabel}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-900 dark:text-slate-200">{currentAgent.name}</span>
        </nav>
        <div className="mt-3 mb-4" />
      </div>

      <SplitRightPanelLayout
        isOpen={isSettingsOpen}
        deferOpenState={false}
        left={
          <ConversationList
            agentId={agentId}
            initialPath={initialPath}
            initialFolders={initialFolders}
            initialConversations={initialConversations}
            onConversationNavigate={() => {
              setNextChatAgentRightPanel(isSettingsOpen ? panelState : null)
            }}
            toolbarRightActions={
              showOpenPanelsButton ? (
                <button
                  type="button"
                  onClick={() => {
                    setPanelState(DEFAULT_AGENT_RIGHT_PANEL_ID)
                  }}
                  aria-label="Open Panels"
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <PanelRightOpen className="h-4 w-4" />
                  <span className="hidden sm:inline">Open Panels</span>
                </button>
              ) : null
            }
          />
        }
        right={
          <AgentRightPanels
            agent={currentAgent}
            onClose={() => {
              setPanelState(null)
              setNextChatAgentRightPanel(null)
            }}
            onAgentSaved={setCurrentAgent}
            initialSection={panelState ?? DEFAULT_AGENT_RIGHT_PANEL_ID}
            onSectionChange={(id) => {
              setPanelState(id)
            }}
          />
        }
      />
    </div>
  )
}
