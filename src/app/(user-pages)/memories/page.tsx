import { SessionRestore } from '@/components/auth'
import MemoriesClient from '@/components/memories/memories-client'
import { RetryButton } from '@/components/RetryButton'
import { Memory, MemoryLevel } from '@/lib/api/memory-types'
import { MemoryAPI } from '@/lib/api/memory.api'
import { AxiosError } from 'axios'

interface Props {
  searchParams: {
    level?: MemoryLevel
    agent_id?: string
    conversation_id?: string
  }
}

const PAGE_SIZE = 30

export default async function MemoriesPage({ searchParams }: Props) {
  const levelParam = searchParams?.level
  const agentId = searchParams?.agent_id || null
  const conversationId = searchParams?.conversation_id || null

  const level: MemoryLevel = ['user', 'agent', 'conversation'].includes(levelParam || '')
    ? (levelParam as MemoryLevel)
    : 'user'

  if (level === 'agent' && !agentId) {
    return (
      <div className="px-4 py-8">
        <RetryButton message="agent_id is required when level=agent" />
      </div>
    )
  }

  if (level === 'conversation' && !conversationId) {
    return (
      <div className="px-4 py-8">
        <RetryButton message="conversation_id is required when level=conversation" />
      </div>
    )
  }

  let unauthorized = false
  let initialMemories: Memory[] = []

  try {
    initialMemories = await MemoryAPI.listMemories({
      level,
      agentId: level === 'agent' ? agentId : null,
      conversationId: level === 'conversation' ? conversationId : null,
      limit: PAGE_SIZE,
      offset: 0,
    })
  } catch (error) {
    if ((error as AxiosError)?.response?.status === 401) {
      unauthorized = true
    } else {
      return (
        <div className="px-4 py-8">
          <RetryButton message={error instanceof Error ? error.message : 'Failed to load memories'} />
        </div>
      )
    }
  }

  if (unauthorized) {
    return (
      <div className="space-y-4 px-4 py-8">
        <div className="rounded-lg border border-gray-200 bg-slate-50 p-4 text-center text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          Loading memories...
        </div>
        <SessionRestore />
      </div>
    )
  }

  return (
    <div className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <div className="mx-auto w-full max-w-4xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Memories</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Memories are your personal notes, facts, or reminders - editable and deletable - that help the AI assist you
            better in future conversations.
          </p>
        </div>
        <MemoriesClient
          initialMemories={initialMemories}
          initialLevel={level}
          initialAgentId={agentId}
          initialConversationId={conversationId}
          pageSize={PAGE_SIZE}
        />
      </div>
    </div>
  )
}
