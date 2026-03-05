import AgentUnifiedView from '@/components/admin/agents/agent-unified-view'
import { SessionRestore } from '@/components/auth'
import { Agent, FolderContent, FolderPathItem } from '@/components/chat/types'
import { RetryButton } from '@/components/RetryButton'
import { AgentAPI } from '@/lib/api/agent.api'
import { AuthAPI } from '@/lib/api/auth.api'
import { FoldersAPI } from '@/lib/api/folders.api'
import { canAccessStockAgents, normalizeRole } from '@/lib/utils/access-control'
import { AxiosError } from 'axios'

interface Props {
  params: Promise<{ agentId: string }>
}

function AgentPageLoading() {
  return <div className="py-8 text-center text-gray-500 dark:text-gray-400">Loading agent...</div>
}

export default async function AdminAgentPage({ params }: Props) {
  const { agentId } = await params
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
      return <RetryButton message={error instanceof Error ? error.message : 'Failed to load agent'} />
    }
  }

  if (unauthorized) {
    return (
      <>
        <AgentPageLoading />
        <SessionRestore />
      </>
    )
  }

  if (!agent) {
    return <div className="py-8 text-center text-gray-500 dark:text-gray-400">Agent not found</div>
  }

  const auth = await AuthAPI.getAuthState()
  const showStockBreadcrumbLink = canAccessStockAgents(normalizeRole(auth.user?.role))
  const initialPath: FolderPathItem[] = [{ id: null, name: null }]

  return (
    <AgentUnifiedView
      agent={agent}
      agentId={agentId}
      initialPath={initialPath}
      initialFolders={initial.folders}
      initialConversations={initial.conversations}
      showStockBreadcrumbLink={showStockBreadcrumbLink}
    />
  )
}
