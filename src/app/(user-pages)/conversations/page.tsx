import ConversationList from '@/components/chat/conversation-list'
import { Agent, FolderContent, FolderPathItem } from '@/components/chat/types'
import { FoldersAPI } from '@/lib/api/folders.api'
import { Suspense } from 'react'

interface Props {
  agentId: Agent['id']
}

function ConversationListLoading() {
  return <div className="py-8 text-center text-gray-500 dark:text-gray-400">Loading conversations...</div>
}

export default async function ConversationsPage({ agentId }: Props) {
  agentId = '6ac69369-116c-4a28-85df-6abde4c04d2e'
  let initial: FolderContent = { folders: [], conversations: [] }
  let error: string | null = null

  try {
    initial = await FoldersAPI.listFolderContent(agentId)
  } catch (e) {
    error = e instanceof Error ? e.message : 'Failed to load conversations'
  }

  if (error) {
    return <div className="py-8 text-center text-red-500 dark:text-red-400">{error}</div>
  }

  const initialPath: FolderPathItem[] = [{ id: null, name: null }]

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col bg-white dark:bg-gray-900">
      <div className="relative flex-1 bg-gray-50 dark:bg-gray-900">
        <Suspense fallback={<ConversationListLoading />}>
          <ConversationList
            agentId={agentId}
            initialPath={initialPath}
            initialFolders={initial.folders}
            initialConversations={initial.conversations}
          />
        </Suspense>
      </div>
    </div>
  )
}
