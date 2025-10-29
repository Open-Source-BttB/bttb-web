import AgentGrid from '@/components/admin/agents/agent-grid'
import { SessionRestore } from '@/components/auth'
import { Agent } from '@/components/chat/types'
import { RetryButton } from '@/components/RetryButton'
import { AgentAPI } from '@/lib/api/agent.api'
import { AxiosError } from 'axios'

export default async function MarketplaceAgentsPage() {
  let agents: Agent[] = []
  let unauthorized = false

  try {
    agents = await AgentAPI.list({ is_marketplace: true })
  } catch (error) {
    if ((error as AxiosError)?.response?.status === 401) {
      unauthorized = true
    } else {
      return <RetryButton message={error instanceof Error ? error.message : 'Failed to load agents'} />
    }
  }

  if (unauthorized) {
    return (
      <>
        <div className="py-8 text-center text-gray-500 dark:text-gray-400">Loading agents...</div>
        <SessionRestore />
      </>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Marketplace Agents</h1>
      <div className="mt-6">
        <AgentGrid agents={agents} />
      </div>
    </div>
  )
}
