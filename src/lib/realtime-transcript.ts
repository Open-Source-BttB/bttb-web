import { Item, MessageItem } from '@/lib/assistant'

type GetMessages = () => Item[]
type SetMessages = (items: Item[]) => void

type Role = 'user' | 'assistant'

export class RealtimeTranscriptService {
  private getMessages: GetMessages
  private setMessages: SetMessages

  private itemIdToIndex: Map<string, number>
  private currentUserItemId: string | null
  private currentAssistantItemId: string | null

  constructor(store: { getMessages: GetMessages; setMessages: SetMessages }) {
    this.getMessages = store.getMessages
    this.setMessages = store.setMessages

    this.itemIdToIndex = new Map()
    this.currentUserItemId = null
    this.currentAssistantItemId = null
  }

  reset(): void {
    this.itemIdToIndex.clear()
    this.currentUserItemId = null
    this.currentAssistantItemId = null
  }

  onUserSpeechStarted(itemId: string): void {
    this.currentUserItemId = itemId
    this.ensurePlaceholder('user', itemId)
  }

  onUserTranscriptionDelta(itemId: string, delta: string): void {
    this.ensurePlaceholder('user', itemId)
    this.appendDelta(itemId, delta)
  }

  onUserTranscriptionCompleted(itemId: string, transcript?: string): void {
    this.finalize(itemId, transcript)
    if (this.currentUserItemId === itemId) this.currentUserItemId = null
  }

  onAssistantItemAdded(itemId: string): void {
    this.currentAssistantItemId = itemId
    this.ensurePlaceholder('assistant', itemId)
  }

  onAssistantTranscriptDelta(itemId: string, delta: string): void {
    this.ensurePlaceholder('assistant', itemId)
    this.appendDelta(itemId, delta)
  }

  onAssistantTranscriptDone(itemId: string, transcript?: string): void {
    this.finalize(itemId, transcript)
    if (this.currentAssistantItemId === itemId) this.currentAssistantItemId = null
  }

  private ensurePlaceholder(role: Role, itemId: string): void {
    if (!itemId) return

    const messages = this.getMessages()
    if (this.itemIdToIndex.has(itemId)) {
      const idx = this.itemIdToIndex.get(itemId) as number
      // Ensure message role/content type are consistent if pre-existing
      const msg = messages[idx] as MessageItem
      if (msg && msg.type === 'message' && msg.role === role && msg.content && msg.content.length > 0) {
        this.setMessages([...messages])
        return
      }
    }

    const contentType = role === 'user' ? 'input_text' : 'output_text'
    const newMessage: MessageItem = {
      type: 'message',
      role,
      content: [{ type: contentType as any, text: '' }],
    }

    const next = [...messages, newMessage]
    this.itemIdToIndex.set(itemId, next.length - 1)
    this.setMessages(next)
  }

  private appendDelta(itemId: string, delta: string): void {
    if (!itemId || typeof delta !== 'string' || delta.length === 0) return
    const messages = this.getMessages()
    let idx = this.itemIdToIndex.get(itemId)
    if (idx === undefined) {
      // Unknown role; default to user to avoid dropping text (should be pre-ensured by callers)
      this.ensurePlaceholder('user', itemId)
      idx = this.itemIdToIndex.get(itemId)
      if (idx === undefined) return
    }
    const msg = messages[idx] as MessageItem
    if (!msg || msg.type !== 'message' || !msg.content || msg.content.length === 0) return
    const contentItem = msg.content[0]
    if (!contentItem || (contentItem.type !== 'input_text' && contentItem.type !== 'output_text')) return
    contentItem.text = (contentItem.text || '') + delta
    this.setMessages([...messages])
  }

  private finalize(itemId: string, fullText?: string): void {
    if (!itemId) return
    const messages = this.getMessages()
    const idx = this.itemIdToIndex.get(itemId)
    if (idx === undefined) return
    const msg = messages[idx] as MessageItem
    if (!msg || msg.type !== 'message' || !msg.content || msg.content.length === 0) return
    const contentItem = msg.content[0]
    if (fullText && typeof fullText === 'string') {
      contentItem.text = fullText
    }
    // Keep the placeholder; it's finalized as-is. Next turn gets a new placeholder.
    this.setMessages([...messages])
  }
}
