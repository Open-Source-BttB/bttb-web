import { RetryButton } from '@/components/RetryButton'
import AgentHeader from '@/components/admin/agents/agent-header'
import AgentPersonalityPanel from '@/components/admin/agents/agent-personality-panel'
import { SessionRestore } from '@/components/auth'
import { Agent } from '@/components/chat/types'
import { AgentAPI } from '@/lib/api/agent.api'
import { AxiosError } from 'axios'
import Link from 'next/link'

interface Props {
  params: {
    agentId: string
  }
}

export default async function AdminAgentPersonalityPage({ params }: Props) {
  const { agentId } = params
  let agent: Agent | null = null
  let unauthorized = false

  try {
    agent = await AgentAPI.getAgentById(agentId)
  } catch (error) {
    if ((error as AxiosError)?.response?.status === 401) {
      unauthorized = true
    } else {
      return <RetryButton message={error instanceof Error ? error.message : 'Failed to load agent'} />
    }
  }

  if (unauthorized) {
    return (
      <>
        <div className="py-8 text-center text-gray-500 dark:text-gray-400">Loading agent...</div>
        <SessionRestore />
      </>
    )
  }

  if (!agent) {
    return <div className="py-8 text-center text-gray-500">Agent not found</div>
  }

  return (
    <div className="w/full mx-auto max-w-4xl bg-gray-50 dark:bg-gray-900">
      <AgentHeader agent={agent} agentId={agentId} current="personality" />
      <div className="px-4 pt-0">
        <AgentPersonalityPanel agent={agent} />
      </div>
    </div>
  )
}
