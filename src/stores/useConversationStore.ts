import { INITIAL_MESSAGE } from '@/config/constants'
import { ChatInput, Item, MessageItem } from '@/lib/assistant'
import { create } from 'zustand'

export type ChatCompletionMessageParam = any
interface ConversationState {
  introMessageItem: MessageItem
  chatMessages: Item[]
  chatInput: ChatInput
  isAssistantLoading: boolean
  conversationId: string
  setConversationId: (id: string) => void
  setChatInput: (input: ChatInput) => void
  setChatMessages: (items: Item[]) => void
  addChatMessage: (item: Item) => void
  setAssistantLoading: (loading: boolean) => void
  rawSet: (state: any) => void
  resetConversation: () => void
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
  setChatMessages: (items) => set({ chatMessages: items }),
  addChatMessage: (item) => set((state) => ({ chatMessages: [...state.chatMessages, item] })),
  setAssistantLoading: (loading) => set({ isAssistantLoading: loading }),
  rawSet: set,
  resetConversation: () =>
    set(() => ({
      chatMessages: [introMessageItem],
    })),
}))

export default useConversationStore
