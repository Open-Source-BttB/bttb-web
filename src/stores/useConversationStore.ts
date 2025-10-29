import { INITIAL_MESSAGE } from '@/config/constants'
import { ChatInput, Item, MessageItem } from '@/lib/assistant'
import { create } from 'zustand'

export type ChatCompletionMessageParam = any
interface ConversationState {
  introMessageItem: MessageItem
  chatMessages: Item[]
  chatInput: ChatInput
  isAssistantLoading: boolean
  isAssistantStreaming: boolean
  conversationId: string
  setConversationId: (id: string) => void
  setChatInput: (input: ChatInput) => void
  setChatMessages: (items: Item[]) => void
  addChatMessage: (item: Item) => void
  setAssistantLoading: (loading: boolean) => void
  setAssistantStreaming: (streaming: boolean) => void
  rawSet: (state: any) => void
}

const introMessageItem: MessageItem = {
  type: 'message',
  role: 'assistant',
  content: [{ type: 'output_text', text: INITIAL_MESSAGE }],
}

const useConversationStore = create<ConversationState>((set) => ({
  introMessageItem,
  chatMessages: [],
  chatInput: { text: '' },
  conversationId: '',
  setConversationId: (id) => set({ conversationId: id }),
  setChatInput: (input) => set({ chatInput: input }),
  isAssistantLoading: false,
  isAssistantStreaming: false,
  setAssistantStreaming: (streaming: boolean) => set({ isAssistantStreaming: streaming ?? false }),
  setChatMessages: (items: Item[]) => set({ chatMessages: items }),
  addChatMessage: (item: Item) => set((state) => ({ chatMessages: [...state.chatMessages, item] })),
  setAssistantLoading: (loading: boolean) => set({ isAssistantLoading: loading }),
  rawSet: set,
}))

export default useConversationStore
