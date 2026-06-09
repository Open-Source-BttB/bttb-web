import { SessionRestore } from '@/components/auth/SessionRestore'
import ChatWithAgentPanels from '@/components/chat/chat-with-agent-panels'
import { ChatConversation } from '@/components/chat/types'
import { RetryButton } from '@/components/RetryButton'
import { ChatPageSkeleton } from '@/components/skeletons/ChatPageSkeleton'
import { AuthAPI } from '@/lib/api/auth.api'
import { ChatAPI } from '@/lib/api/chat.api'
import { ConversationAPI } from '@/lib/api/conversation.api'
import { Item } from '@/lib/assistant'
import { canAccessStockAgents, hasMinRole, normalizeRole } from '@/lib/utils/access-control'
import { AxiosError } from 'axios'
import { Suspense } from 'react'

interface Props {
  conversationId: string
}

export default async function ConversationPage({ params }: { params: Promise<Props> }) {
  const { conversationId } = await params
  let chatItems: Item[] = []
  let conversation: ChatConversation | null = null
  let unauthorized = false

  try {
    const [conversationRes, chatItemsRes] = await Promise.all([
      ConversationAPI.getConversation(conversationId),
      ChatAPI.getMessages(conversationId),
    ])
    conversation = conversationRes
    chatItems = chatItemsRes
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
        <ChatPageSkeleton />
        <SessionRestore />
      </>
    )
  }

  const alias = conversation?.agent?.alias
  const showBreadcrumbs = !!conversation?.agent
  const auth = await AuthAPI.getAuthState()
  const role = normalizeRole(auth.user?.role)
  const showStockBreadcrumbLink = canAccessStockAgents(role)
  const isAdminOrAbove = hasMinRole(role, 'admin')

  return (
    <div className="chat-page-shell h-app-content flex flex-col overflow-hidden max-lg:overscroll-none bg-white dark:bg-slate-900">
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-900">
        {conversation ? (
          <Suspense fallback={<ChatPageSkeleton />}>
            <ChatWithAgentPanels
              conversationId={conversationId}
              agentId={conversation.agent_id}
              chatItems={chatItems}
              agent={conversation.agent}
              showBreadcrumbs={showBreadcrumbs}
              conversationName={conversation.name}
              showStockBreadcrumbLink={showStockBreadcrumbLink}
              isAdminOrAbove={isAdminOrAbove}
            />
          </Suspense>
        ) : (
          <div className="p-4 text-sm text-slate-600 dark:text-slate-300">Conversation not found</div>
        )}
      </div>
    </div>
  )
}
