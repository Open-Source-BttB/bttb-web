import { SessionRestore } from '@/components/auth'
import ConversationList from '@/components/chat/conversation-list'
import { Agent, FolderContent, FolderPathItem } from '@/components/chat/types'
import { RetryButton } from '@/components/RetryButton'
import { AgentAPI } from '@/lib/api/agent.api'
import { FoldersAPI } from '@/lib/api/folders.api'
import { AxiosError } from 'axios'
import { Suspense } from 'react'

interface Props {
  searchParams: {
    agent_id?: string
    agent_alias?: string
  }
}

function ConversationListLoading() {
  return <div className="py-8 text-center text-gray-500 dark:text-gray-400">Loading conversations...</div>
}

export default async function ConversationsPage({ searchParams }: Props) {
  const alias = searchParams?.agent_alias || null
  const id = searchParams?.agent_id || null
  let resolvedAgentId: string | null = null
  let initial: FolderContent = { folders: [], conversations: [] }
  let unauthorized = false

  try {
    if (alias) {
      const [agent, folderContent] = await Promise.all([
        AgentAPI.getAgentByAlias(alias),
        FoldersAPI.listFolderContent(alias, null, true),
      ])
      resolvedAgentId = agent.id
      initial = folderContent
    } else if (id) {
      resolvedAgentId = id
      initial = await FoldersAPI.listFolderContent(id)
    } else {
      throw new Error('agentId or agentAlias is missing')
    }
  } catch (error) {
    if ((error as AxiosError)?.response?.status === 401) {
      unauthorized = true
    } else {
      return <RetryButton message={error instanceof Error ? error.message : 'Failed to load messages'} />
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
    <div className="h-app-content flex flex-col overflow-hidden bg-white dark:bg-gray-900">
      <div className="relative mx-auto w-full max-w-4xl bg-gray-50 dark:bg-gray-900">
        <Suspense fallback={<ConversationListLoading />}>
          <ConversationList
            agentId={resolvedAgentId as Agent['id']}
            initialPath={initialPath}
            initialFolders={initial.folders}
            initialConversations={initial.conversations}
          />
        </Suspense>
      </div>
    </div>
  )
}
