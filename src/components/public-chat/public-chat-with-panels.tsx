'use client'

import AgentRightPanels from '@/components/admin/agents/agent-right-panels'
import type { Agent } from '@/components/chat/types'
import SplitRightPanelLayout from '@/components/layout/split-right-panel-layout'
import { useAgentRightPanelOpen } from '@/hooks'
import { DEFAULT_AGENT_RIGHT_PANEL_ID } from '@/lib/agent-right-panel'
import { PanelRightOpen } from 'lucide-react'
import { useEffect, useState } from 'react'
import PublicChatHeader from './public-chat-header'
import PublicChatShell from './public-chat-shell'

interface PublicChatWithPanelsProps {
	agent: Agent
}

export default function PublicChatWithPanels({ agent }: PublicChatWithPanelsProps) {
	const [panelState, setPanelState, isPanelStateResolved] = useAgentRightPanelOpen()
	const [currentAgent, setCurrentAgent] = useState(agent)
	const isPanelsOpen = panelState !== null

	useEffect(() => {
		if (typeof window === 'undefined') return
		if (!window.matchMedia('(max-width: 1023px)').matches) return
		window.scrollTo(0, 0)
	}, [])
	const showOpenPanelsButton = isPanelStateResolved && !isPanelsOpen

	const openPanelsButton = (
		<button
			type="button"
			onClick={() => setPanelState(panelState ?? DEFAULT_AGENT_RIGHT_PANEL_ID)}
			aria-label="Open Panels"
			className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-white text-slate-700 hover:bg-slate-50 sm:h-9 sm:w-auto sm:gap-2 sm:px-3 sm:text-sm sm:font-medium dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
		>
			<PanelRightOpen className="h-4 w-4" />
			<span className="hidden sm:inline">Open Panels</span>
		</button>
	)

	return (
		<div className="flex min-h-0 flex-1 flex-col overflow-hidden max-lg:overscroll-none">
			<SplitRightPanelLayout
				isOpen={isPanelsOpen}
				deferOpenState={!isPanelStateResolved}
				left={
					<div className="chat-left-column relative flex min-h-0 flex-1 flex-col overflow-hidden">
						<PublicChatHeader
							rightActions={showOpenPanelsButton ? openPanelsButton : null}
						/>
						<PublicChatShell agent={currentAgent} />
					</div>
				}
				right={
					<AgentRightPanels
						agent={currentAgent}
						guestView
						onClose={() => setPanelState(null)}
						onAgentSaved={setCurrentAgent}
						initialSection={panelState ?? DEFAULT_AGENT_RIGHT_PANEL_ID}
						onSectionChange={(id) => setPanelState(id)}
						introPreviewChatAttached
					/>
				}
			/>
		</div>
	)
}
