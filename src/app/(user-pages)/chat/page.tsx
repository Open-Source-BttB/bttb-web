import { Chat } from '@/components/chat/Chat'
import { ChatMessage } from '@/components/chat/types'
import { createDummyChatMessages } from '@/data/chat'

export default async function ChatPage() {
  let chatMessages: ChatMessage[]

  try {
    // chatData = await fetchChatData()
    chatMessages = createDummyChatMessages(20)
  } catch (error) {
    console.error('Failed to load chat data:', error)
    // In a real app, you might want to handle this differently
    // For now, we'll throw to show an error
    throw new Error('Failed to load chat data')
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col bg-white dark:bg-gray-900">
      <div className="relative flex-1 bg-gray-50 dark:bg-gray-900">
        <Chat conversationId="1" agentId="1" messages={chatMessages} />
      </div>
    </div>
  )
}
