import { SessionRestore } from '@/components/auth/SessionRestore'
import Assistant from '@/components/chat/assistant-component'
import ChatBreadcrumbs from '@/components/chat/chat-breadcrumbs'
import { ChatConversation } from '@/components/chat/types'
import { RetryButton } from '@/components/RetryButton'
import { ChatPageSkeleton } from '@/components/skeletons/ChatPageSkeleton'
import { AuthAPI } from '@/lib/api/auth.api'
import { ChatAPI } from '@/lib/api/chat.api'
import { ConversationAPI } from '@/lib/api/conversation.api'
import { Item } from '@/lib/assistant'
import { canAccessStockAgents, normalizeRole } from '@/lib/utils/access-control'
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
  const showBreadcrumbs = !!conversation?.agent && alias !== 'librarian'
  const auth = await AuthAPI.getAuthState()
  const showStockBreadcrumbLink = canAccessStockAgents(normalizeRole(auth.user?.role))

  return (
    <div className="flex h-[calc(100vh-60px)] flex-col bg-white dark:bg-slate-900">
      {showBreadcrumbs && conversation?.agent && (
        <ChatBreadcrumbs
          agent={conversation.agent}
          conversationName={conversation.name}
          showStockBreadcrumbLink={showStockBreadcrumbLink}
        />
      )}

      <div className="relative flex-1 bg-white dark:bg-slate-900">
        {conversation ? (
          <Suspense fallback={<ChatPageSkeleton />}>
            <Assistant conversationId={conversationId} agentId={conversation.agent_id} chatItems={chatItems} />
          </Suspense>
        ) : (
          <div className="p-4 text-sm text-slate-600 dark:text-slate-300">Conversation not found</div>
        )}
      </div>
    </div>
  )
}
