import { AGENT_INTRO_DEFAULT, ChatMode } from '@/components/chat/types'
import { SpokenResponsePlayerHandle } from '@/components/chat/voice/SpokenResponsePlayer'
import { ChatInput, Item, MessageItem } from '@/lib/assistant'
import { create } from 'zustand'

export type ChatCompletionMessageParam = any
interface ConversationState {
  chatMessages: Item[]
  chatInput: ChatInput
  isAssistantLoading: boolean
  isAssistantStreaming: boolean
  /** True while reasoning SSE deltas are arriving for the current turn. */
  isReasoningStreaming: boolean
  conversationId: string
  chatMode: ChatMode
  setConversationId: (id: string) => void
  setChatMode: (mode: ChatMode) => void
  setChatInput: (input: ChatInput) => void
  setChatMessages: (items: Item[]) => void
  addChatMessage: (item: Item) => void
  setAssistantLoading: (loading: boolean) => void
  setAssistantStreaming: (streaming: boolean) => void
  setReasoningStreaming: (streaming: boolean) => void
  rawSet: (state: any) => void
  upsertStreamingUserMessage: (text: string) => void
  clearStreamingUserMessageIfEmpty: () => void
  spokenPlayerRef: React.RefObject<SpokenResponsePlayerHandle> | null
  setSpokenPlayerRef: (ref: React.RefObject<SpokenResponsePlayerHandle> | null) => void
  speakBackEnabled: boolean
  setSpeakBackEnabled: (enabled: boolean) => void
  // UI hint: model is quiet, user can start speaking
  canSpeakHintVisible: boolean
  setCanSpeakHintVisible: (visible: boolean) => void
  composerPrefillText: string
  composerPrefillToken: number
  requestComposerPrefill: (text: string) => void
  clearComposerPrefill: () => void
}

const useConversationStore = create<ConversationState>((set, get) => ({
  chatMessages: [],
  chatInput: { text: '' },
  conversationId: '',
  chatMode: ChatMode.Text,
  setChatMode: (mode: ChatMode) => set({ chatMode: mode }),
  setConversationId: (id) => set({ conversationId: id }),
  setChatInput: (input) => set({ chatInput: input }),
  isAssistantLoading: false,
  isAssistantStreaming: false,
  isReasoningStreaming: false,
  setAssistantStreaming: (streaming: boolean) => set({ isAssistantStreaming: streaming ?? false }),
  setReasoningStreaming: (streaming: boolean) => set({ isReasoningStreaming: streaming ?? false }),
  setChatMessages: (items: Item[]) => set({ chatMessages: items }),
  addChatMessage: (item: Item) => set((state) => ({ chatMessages: [...state.chatMessages, item] })),
  setAssistantLoading: (loading: boolean) => set({ isAssistantLoading: loading }),
  rawSet: set,
  upsertStreamingUserMessage: (text: string) => {
    const messages = [...(get().chatMessages || [])]
    const last = messages[messages.length - 1]
    const isLastUser = !!last && last.type === 'message' && (last as MessageItem).role === 'user'
    if (isLastUser) {
      const msg = last as MessageItem
      const contentItem = msg.content[0]
      if (contentItem && contentItem.type === 'input_text') {
        contentItem.text = text
      } else {
        msg.content = [{ type: 'input_text', text }]
      }
    } else {
      const newMsg: MessageItem = {
        type: 'message',
        role: 'user',
        content: [{ type: 'input_text', text }],
      }
      messages.push(newMsg as Item)
    }
    set({ chatMessages: messages })
  },
  clearStreamingUserMessageIfEmpty: () => {
    // If empty, remove trailing empty user message
    const messages = [...(get().chatMessages || [])]
    const last = messages[messages.length - 1]
    const isLastUser = !!last && last.type === 'message' && (last as MessageItem).role === 'user'
    if (isLastUser) {
      const msg = last as MessageItem
      const contentItem = msg.content[0]
      const text = contentItem?.text || ''
      if (!text?.trim()) {
        messages.pop()
        set({ chatMessages: messages })
      }
    }
  },
  spokenPlayerRef: null,
  setSpokenPlayerRef: (ref) => set({ spokenPlayerRef: ref }),
  speakBackEnabled: false, // toggle from UI mode
  setSpeakBackEnabled: (enabled: boolean) => set({ speakBackEnabled: enabled }),
  canSpeakHintVisible: false,
  setCanSpeakHintVisible: (visible: boolean) => set({ canSpeakHintVisible: visible }),
  composerPrefillText: '',
  composerPrefillToken: 0,
  requestComposerPrefill: (text: string) =>
    set((state) => ({
      composerPrefillText: text,
      composerPrefillToken: state.composerPrefillToken + 1,
    })),
  clearComposerPrefill: () => set({ composerPrefillText: '' }),
}))

export default useConversationStore
