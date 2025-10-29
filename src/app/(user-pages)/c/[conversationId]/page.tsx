import Assistant from '@/components/chat/assistant'
import { ChatPageSkeleton } from '@/components/skeletons/ChatPageSkeleton'
import { Spinner } from '@/components/ui'
import { Suspense } from 'react'

interface Props {
  conversationId: string
}

export default async function ConversationPage({ params }: { params: Promise<Props> }) {
  const { conversationId } = await params
  // let chatItems: Item[] = []
  // let unauthorized = false

  // try {
  //   chatItems = await ChatAPI.getMessages(conversationId)
  // } catch (error) {
  //   if ((error as AxiosError)?.response?.status === 401) {
  //     unauthorized = true
  //   } else {
  //     return <RetryButton message={error instanceof Error ? error.message : 'Failed to load messages'} />
  //   }
  // }

  return (
    <div className="flex h-[calc(100vh-60px)] flex-col bg-white dark:bg-gray-900">
      <div className="relative flex-1 bg-gray-50 dark:bg-gray-900">
        {/* <Chat conversationId="1" agentId="1" messages={chatMessages} /> */}
        <Suspense fallback={<ChatPageSkeleton />}>
          <Assistant conversationId={conversationId} />
        </Suspense>
      </div>
    </div>
  )
}
