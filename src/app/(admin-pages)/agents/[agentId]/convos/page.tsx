import AgentHeader from '@/components/admin/agents/agent-header'
import { SessionRestore } from '@/components/auth'
import ConversationList from '@/components/chat/conversation-list'
import { Agent, FolderContent, FolderPathItem } from '@/components/chat/types'
import { RetryButton } from '@/components/RetryButton'
import { AgentAPI } from '@/lib/api/agent.api'
import { FoldersAPI } from '@/lib/api/folders.api'
import { AxiosError } from 'axios'
import { Suspense } from 'react'

interface Props {
  params: {
    agentId: string
  }
}

function ConversationListLoading() {
  return <div className="py-8 text-center text-gray-500 dark:text-gray-400">Loading conversations...</div>
}

export default async function AdminAgentConvosPage({ params }: Props) {
  const { agentId } = params
  let initial: FolderContent = { folders: [], conversations: [] }
  let agent: Agent | null = null
  let unauthorized = false

  try {
    agent = await AgentAPI.getAgentById(agentId)
    initial = await FoldersAPI.listFolderContent(agentId)
  } catch (error) {
    if ((error as AxiosError)?.response?.status === 401) {
      unauthorized = true
    } else {
      return <RetryButton message={error instanceof Error ? error.message : 'Failed to load conversations'} />
    }
  }

  if (unauthorized) {
    return (
      <>
        <ConversationListLoading />
        <SessionRestore />
      </>
    )
  }

  const initialPath: FolderPathItem[] = [{ id: null, name: null }]

  return (
    <div className="relative mx-auto w-full max-w-4xl bg-gray-50 dark:bg-gray-900">
      {agent ? <AgentHeader agent={agent} agentId={agentId} current="convos" /> : null}
      <Suspense fallback={<ConversationListLoading />}>
        <ConversationList
          agentId={agentId}
          initialPath={initialPath}
          initialFolders={initial.folders}
          initialConversations={initial.conversations}
        />
      </Suspense>
    </div>
  )
}
