import { SessionRestore } from '@/components/auth/SessionRestore'
import Assistant from '@/components/chat/assistant-component'
import { RetryButton } from '@/components/RetryButton'
import { ChatPageSkeleton } from '@/components/skeletons/ChatPageSkeleton'
import { ChatAPI } from '@/lib/api/chat.api'
import { Item } from '@/lib/assistant'
import { AxiosError } from 'axios'
import { Suspense } from 'react'

interface Props {
  conversationId: string
}

export default async function ConversationPage({ params }: { params: Promise<Props> }) {
  const { conversationId } = await params
  let chatItems: Item[] = []
  let unauthorized = false

  try {
    chatItems = await ChatAPI.getMessages(conversationId)
    console.log('chatItems.length', chatItems.length)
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

  return (
    <div className="flex h-[calc(100vh-60px)] flex-col bg-white dark:bg-slate-900">
      <div className="relative flex-1 bg-white dark:bg-slate-900">
        <Suspense fallback={<ChatPageSkeleton />}>
          <Assistant conversationId={conversationId} chatItems={chatItems} />
        </Suspense>
      </div>
    </div>
  )
}
