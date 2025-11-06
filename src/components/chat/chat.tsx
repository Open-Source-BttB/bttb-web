'use client'

import { useAuth } from '@/hooks'
import { UserAPI } from '@/lib/api/user.api'
import { Item, MessageItem } from '@/lib/assistant'
import { getPreference } from '@/lib/user/preferences'
import useConversationStore from '@/stores/useConversationStore'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PulsingDots } from '../ui'
import Message from './message'
import ModeUI from './mode-ui'
import ModeSelectorModal from './modes/ModeSelectorModal'
import Reasoning from './reasoning'
import ToolCall from './tool-call'
import { ChatMode, ConversationMode } from './types'

interface ChatProps {
  conversationId: string
  items: Item[]
  onSendMessage: (message: string) => void
  onRetryMessage: (messageItem: MessageItem) => void
  onApprovalResponse: (approve: boolean, id: string) => void
}

const Chat: React.FC<ChatProps> = ({ conversationId, items, onSendMessage, onRetryMessage, onApprovalResponse }) => {
  const agentId = 'agent-1'
  const { user } = useAuth()

  const userInteractionRef = useRef<boolean>(false)

  const itemsEndRef = useRef<HTMLDivElement>(null)
  const { isAssistantLoading, isAssistantStreaming, conversationMode } = useConversationStore()
  const [selectedMode, setSelectedMode] = useState<ChatMode>(
    (user && getPreference<ChatMode>(user, 'chat_mode', ChatMode.Text)) || ChatMode.Text
  )
  const [isModeModalOpen, setIsModeModalOpen] = useState(false)

  const scrollToBottom = () => {
    itemsEndRef.current?.scrollIntoView({ behavior: isAssistantStreaming || isAssistantLoading ? 'smooth' : 'instant' })
    scrollRef.current = true
  }

  const handleSelectMode = useCallback(
    (mode: ChatMode) => {
      setSelectedMode(mode)
      UserAPI.upsertUserPreference('chat_mode', mode)
    },
    [user]
  )

  const scrollRef = useRef<boolean>(false)
  useEffect(() => {
    if (conversationMode == ConversationMode.Conversation) {
      scrollToBottom()
      return
    }

    if (items.length === 0 || scrollRef.current) return
    scrollToBottom()
  }, [items, conversationMode])

  useEffect(() => {
    if (isAssistantLoading) {
      userInteractionRef.current = true
    }
  }, [isAssistantLoading])

  useEffect(() => {
    scrollRef.current = false
  }, [isAssistantStreaming])

  const isLastItemAssistant = useMemo(() => {
    return (
      items.length > 0 &&
      items[items.length - 1].type === 'message' &&
      (items[items.length - 1] as MessageItem).role === 'assistant'
    )
  }, [items])

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 flex flex-col">
        {/* Chat messages */}
        <div className="scrollbar-gutter-stable -mb-8 flex-1 overflow-y-auto pb-6">
          <div className="container mx-auto max-w-4xl px-2 py-4">
            <div className="flex flex-col space-y-4">
              {items.map((item, index) => (
                <div
                  key={index}
                  className={`${index === items.length - 1 && isLastItemAssistant && userInteractionRef.current ? 'chat-window-height' : ''}`}
                >
                  {item.type === 'reasoning' ? (
                    <Reasoning message={item} />
                  ) : item.type === 'tool_call' ? (
                    <ToolCall toolCall={item} />
                  ) : item.type === 'message' ? (
                    <Message message={item} onRetry={onRetryMessage} />
                  ) : null}
                </div>
              ))}

              {isAssistantLoading && (
                <div className="px-6 py-4">
                  <PulsingDots />
                </div>
              )}
              <div ref={itemsEndRef} />
            </div>
          </div>
        </div>

        {/* Mode area */}
        <div className="mx-auto mb-3 w-full max-w-4xl px-2">
          {
            <ModeUI
              mode={selectedMode || ChatMode.Text}
              conversationId={conversationId}
              agentId={agentId}
              onSendText={onSendMessage}
              appendToUserMessages={() => {}}
              saveVoiceChatMessage={() => {}}
              onOpenChangeMode={() => setIsModeModalOpen(true)}
            />
          }
        </div>
      </div>

      <ModeSelectorModal
        isOpen={isModeModalOpen}
        mode={selectedMode || ChatMode.Text}
        onClose={() => setIsModeModalOpen(false)}
        onSelect={handleSelectMode}
      />
    </div>
  )
}

export default Chat
