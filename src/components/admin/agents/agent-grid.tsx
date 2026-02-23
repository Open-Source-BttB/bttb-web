'use client'

import { Agent } from '@/components/chat/types'
import { useAuth } from '@/hooks'
import { hasMinRole } from '@/lib/utils/access-control'
import { ArrowUpRight, Box, Globe2, PencilLine, Store } from 'lucide-react'
import Link from 'next/link'
import { MouseEvent, useMemo, useState } from 'react'
import { AgentSettingsModal } from './settings'

interface Props {
  agents: Agent[]
  hideBadges?: boolean
  onAgentUpdated?: (agent: Agent) => void
  highlightDefaults?: boolean
  /** Slightly smaller, subdued cards for "Interacted with" section. */
  variant?: 'default' | 'interacted'
}

export default function AgentGrid({
  agents,
  hideBadges = false,
  onAgentUpdated,
  highlightDefaults = false,
  variant = 'default',
}: Props) {
  const { user } = useAuth()
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null)

  const sortedAgents = useMemo(() => [...(agents || [])].sort((a, b) => a.name.localeCompare(b.name)), [agents])

  function handleEditClick(agent: Agent, event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    event.stopPropagation()
    setEditingAgent(agent)
  }

  function handleSaved(agent: Agent) {
    onAgentUpdated?.(agent)
    setEditingAgent(agent)
  }

  if (!agents?.length) {
    return <div className="py-8 text-center text-slate-500 dark:text-slate-400">No agents found</div>
  }

  const isInteracted = variant === 'interacted'
  const gridClasses = isInteracted
    ? 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
    : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'

  return (
    <>
      <div className={gridClasses}>
        {sortedAgents.map((agent) => {
          const hasCreator = Boolean(agent.creator_id)
          const isOwner = hasCreator && user?.id === agent.creator_id
          const canEdit = isOwner || (!hasCreator && hasMinRole(user?.role, 'super-admin'))
          const showBadges = !hideBadges && (agent.is_public || agent.is_marketplace || agent.is_stock)
          const cardTone =
            highlightDefaults && !hasCreator
              ? 'border-indigo-200 bg-white ring-1 ring-indigo-100 dark:border-indigo-500/40 dark:bg-slate-900 dark:ring-indigo-500/30'
              : isInteracted
                ? 'border border-dashed border-slate-300 bg-slate-100/90 dark:border-slate-600 dark:bg-slate-800/90 border-l-4 border-l-slate-400 dark:border-l-slate-500'
                : 'border border-gray-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
          const cardPadding = isInteracted ? 'p-3' : 'p-5'
          const cardClasses = `group relative block text-slate-900 shadow-sm transition hover:shadow-md dark:text-slate-100 ${cardTone} ${cardPadding} ${isInteracted ? 'rounded-lg' : 'rounded-xl'}`

          return (
            <Link key={agent.id} href={`/agents/${agent.id}/convos`} className={cardClasses}>
              <div
                className={`absolute flex items-center gap-2 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${isInteracted ? 'top-2 right-2' : 'top-4 right-4'}`}
              >
                {canEdit ? (
                  <button
                    type="button"
                    onClick={(event) => handleEditClick(agent, event)}
                    aria-label="Edit agent"
                    className="rounded-md border border-gray-200 bg-white p-1 text-slate-500 shadow-sm transition hover:border-indigo-500 hover:text-indigo-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
                  >
                    <PencilLine className={isInteracted ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
                  </button>
                ) : null}
                <ArrowUpRight className={isInteracted ? 'h-4 w-4' : 'h-5 w-5'} />
              </div>

              <div className={isInteracted ? 'space-y-1.5' : 'space-y-2'}>
                <h3
                  className={`truncate font-semibold ${isInteracted ? 'text-sm' : 'text-base'}`}
                >
                  {agent.name}
                </h3>

                {showBadges ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {agent.is_public && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2 py-1 text-[11px] font-medium text-white dark:bg-teal-500">
                        <Globe2 className="h-3.5 w-3.5" />
                        Public
                      </span>
                    )}

                    {agent.is_marketplace && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2 py-1 text-[11px] font-medium text-white dark:bg-indigo-500">
                        <Store className="h-3.5 w-3.5" />
                        Marketplace
                      </span>
                    )}

                    {agent.is_stock && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-500 px-2 py-1 text-[11px] font-medium text-white dark:bg-yellow-600">
                        <Box className="h-3.5 w-3.5" />
                        Stock
                      </span>
                    )}
                  </div>
                ) : null}

                <p
                  className={`text-slate-600 dark:text-slate-300 ${isInteracted ? 'line-clamp-2 text-xs' : 'line-clamp-3 text-sm'}`}
                >
                  {agent.description || 'No description provided.'}
                </p>
              </div>
            </Link>
          )
        })}
      </div>

      {editingAgent ? (
        <AgentSettingsModal agent={editingAgent} onClose={() => setEditingAgent(null)} onSaved={handleSaved} />
      ) : null}
    </>
  )
}
