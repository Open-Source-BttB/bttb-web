'use client'

import AgentRightPanels from '@/components/admin/agents/agent-right-panels'
import { Agent } from '@/components/chat/types'
import ChatBreadcrumbs from '@/components/chat/chat-breadcrumbs'
import SplitRightPanelLayout from '@/components/layout/split-right-panel-layout'
import { useAgentRightPanelOpen } from '@/hooks'
import { Item } from '@/lib/assistant'
import { PanelRightOpen, Plus } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import Assistant from './assistant-component'

const DEFAULT_PANEL = 'personality' as const

interface ChatWithAgentPanelsProps {
	conversationId: string
	agentId: string
	chatItems: Item[]
	agent: Agent
	showBreadcrumbs: boolean
	conversationName?: string
	showStockBreadcrumbLink?: boolean
}

export default function ChatWithAgentPanels({
	conversationId,
	agentId,
	chatItems,
	agent,
	showBreadcrumbs,
	conversationName,
	showStockBreadcrumbLink,
}: ChatWithAgentPanelsProps) {
	const [panelState, setPanelState] = useAgentRightPanelOpen()
	const isPanelsOpen = panelState !== null
	const [currentAgent, setCurrentAgent] = useState(agent)

	return (
		<div className="flex min-h-0 flex-1 flex-col overflow-hidden">
			<SplitRightPanelLayout
				isOpen={isPanelsOpen}
				left={
					<div className="flex min-h-0 flex-1 flex-col overflow-hidden">
						{showBreadcrumbs ? (
							<ChatBreadcrumbs
								agent={currentAgent}
								conversationName={conversationName}
								showStockBreadcrumbLink={showStockBreadcrumbLink}
								backHref={`/agents/${agentId}`}
								rightActions={
									<div className="flex items-center gap-2">
										<Link
											href={`/agents/${agentId}`}
											className="inline-flex h-9 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
										>
											<Plus className="h-4 w-4" />
											<span className="hidden sm:inline">New Thread</span>
										</Link>
										{!isPanelsOpen ? (
											<button
												type="button"
												onClick={() =>
													setPanelState(panelState ?? DEFAULT_PANEL)
												}
												aria-label="Open Panels"
												className="inline-flex h-9 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
											>
												<PanelRightOpen className="h-4 w-4" />
												<span className="hidden sm:inline">
													Open Panels
												</span>
											</button>
										) : null}
									</div>
								}
							/>
						) : null}
						<Assistant
							conversationId={conversationId}
							agentId={agentId}
							chatItems={chatItems}
						/>
					</div>
				}
				right={
					<AgentRightPanels
						agent={currentAgent}
						onClose={() => setPanelState(null)}
						onAgentSaved={setCurrentAgent}
						initialSection={panelState ?? DEFAULT_PANEL}
						onSectionChange={(id) => setPanelState(id)}
					/>
				}
			/>
		</div>
	)
}
