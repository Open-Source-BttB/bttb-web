'use client'

import AgentGrid from '@/components/admin/agents/agent-grid'
import { AgentSettingsModal } from '@/components/admin/agents/settings'
import { Agent } from '@/components/chat/types'
import { Divider } from '@/ui-kit'
import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'

interface Props {
  initialAgents: Agent[]
}

export default function YourAgentsClient({ initialAgents }: Props) {
  const [agents, setAgents] = useState<Agent[]>(initialAgents || [])
  const [openCreate, setOpenCreate] = useState(false)
  const [createdAgent, setCreatedAgent] = useState<Agent | null>(null)

  const { myAgents, interactedAgents } = useMemo(() => {
    const list = [...(agents || [])]
    const withInteracted = list.filter((a) => a.interacted_at != null && a.interacted_at !== '')
    const withoutInteracted = list.filter((a) => !a.interacted_at)
    const my = withoutInteracted.sort((a, b) => (a.created_at > b.created_at ? -1 : 1))
    const interacted = withInteracted.sort((a, b) => ((b.interacted_at ?? '') > (a.interacted_at ?? '') ? 1 : -1))
    return { myAgents: my, interactedAgents: interacted }
  }, [agents])

  function upsertAgent(agent: Agent) {
    setAgents((prev) => {
      const exists = prev.find((a) => a.id === agent.id)
      if (exists) {
        return prev.map((a) => (a.id === agent.id ? agent : a))
      }
      return [agent, ...prev]
    })
  }

  function handleCreated(agent: Agent) {
    upsertAgent(agent)
    setCreatedAgent(agent)
  }

  function handleCloseCreate() {
    setOpenCreate(false)
    setCreatedAgent(null)
  }

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Your Agents</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">Agents you created or own.</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCreatedAgent(null)
            setOpenCreate(true)
          }}
          className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          <Plus className="h-4 w-4" />
          Create agent
        </button>
      </div>

      <div className="mt-6">
        <AgentGrid agents={myAgents} onAgentUpdated={upsertAgent} highlightDefaults />
        {interactedAgents.length > 0 && (
          <>
            <Divider className="my-8 border-slate-200 dark:border-slate-700" />
            <section aria-labelledby="interacted-heading" className="mt-6">
              <div className="mb-4">
                <h2 id="interacted-heading" className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
                  Interacted agents
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Agents you&apos;ve chatted with or used recently.
                </p>
              </div>
              <AgentGrid
                agents={interactedAgents}
                onAgentUpdated={upsertAgent}
                highlightDefaults
                variant="interacted"
              />
            </section>
          </>
        )}
      </div>

      {openCreate ? (
        <AgentSettingsModal agent={createdAgent ?? undefined} onClose={handleCloseCreate} onSaved={handleCreated} />
      ) : null}
    </>
  )
}
