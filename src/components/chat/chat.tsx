'use client'

import { useAuth } from '@/hooks'
import { UserAPI } from '@/lib/api/user.api'
import { Item, MessageItem } from '@/lib/assistant'
import { getPreference } from '@/lib/user/preferences'
import useConversationStore from '@/stores/useConversationStore'
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { PulsingDots } from '../ui'
import Message from './message'
import ModeUI from './mode-ui'
import ModeSelectorModal from './modes/ModeSelectorModal'
import Reasoning from './reasoning'
import ToolCall from './tool-call'
import { ChatMode, ConversationMode } from './types'
import VirtualizedChatList from './virtualized-chat-list'

interface ChatProps {
  conversationId: string
  items: Item[]
  onSendMessage: (message: string) => void
  onRetryMessage: (messageItem: MessageItem) => void
  onApprovalResponse: (approve: boolean, id: string) => void
}

const Chat: React.FC<ChatProps> = ({
  conversationId,
  items: itemFromProps,
  onSendMessage,
  onRetryMessage,
  onApprovalResponse,
}) => {
  const agentId = 'agent-1'
  const { user } = useAuth()

  const userInteractionRef = useRef<boolean>(false)

  const itemsEndRef = useRef<HTMLDivElement>(null)
  const {
    isAssistantLoading,
    isAssistantStreaming,
    chatMode,
    chatMessages,
    setChatMessages,
    setConversationId,
    introMessageItem,
  } = useConversationStore()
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
      useConversationStore.getState().setChatMode(mode)
      UserAPI.upsertUserPreference('chat_mode', mode)
    },
    [user]
  )

  const scrollRef = useRef<boolean>(false)
  useEffect(() => {
    if (chatMode == ChatMode.Conversation) {
      scrollToBottom()
      return
    }

    if (chatMessages.length === 0 || scrollRef.current) return
    scrollToBottom()
  }, [chatMessages, chatMode])

  useEffect(() => {
    if (isAssistantLoading) {
      userInteractionRef.current = true
    }
  }, [isAssistantLoading])

  useEffect(() => {
    scrollRef.current = false
  }, [isAssistantStreaming])

  useEffect(() => {
    setConversationId(conversationId)
    if (itemFromProps.length === 0) {
      setChatMessages([introMessageItem])
    } else {
      setChatMessages(itemFromProps)
    }
  }, [conversationId, itemFromProps])

  const isLastItemAssistant = useMemo(() => {
    return (
      chatMessages.length > 0 &&
      chatMessages[chatMessages.length - 1].type === 'message' &&
      (chatMessages[chatMessages.length - 1] as MessageItem).role === 'assistant'
    )
  }, [chatMessages])

  const hasScrolledRef = useRef(false)
  useEffect(() => {
    if (chatMessages.length > 0 && !hasScrolledRef.current) {
      hasScrolledRef.current = true
    }
  }, [])

  const shouldStickToEnd = (!hasScrolledRef.current && chatMessages.length > 0) || chatMode === ChatMode.Conversation

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 flex flex-col">
        {/* Chat messages (virtualized) */}
        <VirtualizedChatList
          items={chatMessages}
          followOutput={true}
          scrollToEndSignal={shouldStickToEnd ? chatMessages.length : undefined}
          className="scrollbar-gutter-stable -mb-8 flex-1 overflow-y-auto pb-6"
          onReachTop={() => {
            /* TODO: wire paging when API available */
          }}
          renderItem={(item, index) => (
            <div
              className={`container mx-auto max-w-4xl px-2 py-2 ${
                index === chatMessages.length - 1 && isLastItemAssistant && userInteractionRef.current
                  ? 'chat-window-height'
                  : ''
              }`}
            >
              <div className="flex flex-col space-y-4">
                {item.type === 'reasoning' ? (
                  <Reasoning message={item} />
                ) : item.type === 'tool_call' ? (
                  <ToolCall toolCall={item} />
                ) : item.type === 'message' ? (
                  <Message message={item} onRetry={onRetryMessage} />
                ) : null}
                {index === chatMessages.length - 1 && isAssistantLoading && (
                  <>
                    <div className="px-6 py-4">
                      <PulsingDots />
                    </div>
                  </>
                )}

                {index === chatMessages.length - 1 && <div ref={itemsEndRef} className="h-4" />}
              </div>
            </div>
          )}
        />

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
