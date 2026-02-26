import AgentGrid from '@/components/admin/agents/agent-grid'
import { SessionRestore } from '@/components/auth'
import { Agent } from '@/components/chat/types'
import { RetryButton } from '@/components/RetryButton'
import { AgentAPI } from '@/lib/api/agent.api'
import { AuthAPI } from '@/lib/api/auth.api'
import { canAccessStockAgents, normalizeRole } from '@/lib/utils/access-control'
import { AxiosError } from 'axios'
import Link from 'next/link'
import { redirect } from 'next/navigation'

export default async function StockAgentsPage() {
  const auth = await AuthAPI.getAuthState()
  if (!canAccessStockAgents(normalizeRole(auth.user?.role))) {
    redirect('/agents')
  }

  let agents: Agent[] = []
  let unauthorized = false

  try {
    agents = await AgentAPI.list({ is_stock: true })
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
      <nav className="text-sm text-slate-500 dark:text-slate-400">
        <Link href="/agents" className="hover:underline">
          Agents
        </Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900 dark:text-slate-200">Stock Agents</span>
      </nav>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">Stock Agents</h1>
      <div className="mt-6">
        <AgentGrid agents={agents} hideBadges />
      </div>
    </div>
  )
}
