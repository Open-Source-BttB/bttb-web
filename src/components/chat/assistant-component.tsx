'use client'
import { Agent } from '@/components/chat/types'
import { Item, MessageItem, processMessages } from '@/lib/assistant'
import useConversationStore from '@/stores/useConversationStore'
import useIntroPreviewStore from '@/stores/useIntroPreviewStore'
import React, { useCallback, useEffect } from 'react'
import Chat from './chat'

interface AssistantProps {
  conversationId: string
  agentId: string
  chatItems: Item[]
  agent: Agent
}

export default function Assistant({ conversationId, agentId, chatItems, agent }: AssistantProps) {
  const { addChatMessage, setAssistantLoading, setChatInput } = useConversationStore()

  const handleSendMessage = useCallback(
    async (message: string, wasAddedToChat: boolean = false) => {
      message = message.trim()
      if (!message) return

      const userItem: Item = {
        type: 'message',
        role: 'user',
        content: [{ type: 'input_text', text: message }],
      }

      try {
        setAssistantLoading(true)
        if (!wasAddedToChat) {
          addChatMessage(userItem)
        }
        setChatInput({ text: message })
        await processMessages()
      } catch (error) {
        console.error('Error processing message:', error)
      }
    },
    [addChatMessage, setAssistantLoading, setChatInput]
  )

  useEffect(() => {
    const send = (text: string) => {
      void handleSendMessage(text)
    }
    useIntroPreviewStore.getState().setSendFromIntroPreview(send)
    return () => {
      useIntroPreviewStore.getState().setSendFromIntroPreview(null)
    }
  }, [handleSendMessage])

  const handleRetryMessage = async (messageItem: MessageItem) => {
    try {
      setAssistantLoading(true)
      messageItem.error = undefined // clear the error
      setChatInput({ message_id: messageItem.id })
      await processMessages()
    } catch (error) {
      console.error('Error processing message:', error)
    }
  }

  const handleApprovalResponse = async (approve: boolean, id: string) => {
    // const approvalItem = {
    //   type: 'mcp_approval_response',
    //   approve,
    //   approval_request_id: id,
    // } as any
    // try {
    //   addConversationItem(approvalItem)
    //   await processMessages()
    // } catch (error) {
    //   console.error('Error sending approval response:', error)
    // }
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-zinc-900">
      <Chat
        conversationId={conversationId}
        agentId={agentId}
        agent={agent}
        items={chatItems}
        onSendMessage={handleSendMessage}
        onRetryMessage={handleRetryMessage}
        onApprovalResponse={handleApprovalResponse}
      />
    </div>
  )
}
