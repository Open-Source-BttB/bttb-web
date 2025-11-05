'use client'
import { Item, MessageItem, processMessages } from '@/lib/assistant'
import useConversationStore from '@/stores/useConversationStore'
import React, { useEffect } from 'react'
import Chat from './chat'

interface AssistantProps {
  conversationId: string
  chatItems: Item[]
}

export default function Assistant({ conversationId, chatItems }: AssistantProps) {
  const {
    chatMessages,
    setChatMessages,
    addChatMessage,
    setAssistantLoading,
    setChatInput,
    setConversationId,
    introMessageItem,
  } = useConversationStore()

  const handleSendMessage = async (message: string, wasAddedToChat: boolean = false) => {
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
  }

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

  useEffect(() => {
    // setConversationId(conversationId)
    // const loadInitialMessages = async () => {
    //   setAssistantLoading(true)
    //   const chatItems = await ChatAPI.getMessages(conversationId)
    //   setAssistantLoading(false)
    //   if (chatItems.length === 0) {
    //     setChatMessages([introMessageItem])
    //   } else {
    //     setChatMessages(chatItems)
    //   }
    // }
    // loadInitialMessages()
    setConversationId(conversationId)
    if (chatItems.length === 0) {
      setChatMessages([introMessageItem])
    } else {
      setChatMessages(chatItems)
    }
  }, [conversationId, chatItems])

  return (
    <div className="h-full w-full bg-white p-4">
      <Chat
        conversationId={conversationId}
        items={chatMessages}
        onSendMessage={handleSendMessage}
        onRetryMessage={handleRetryMessage}
        onApprovalResponse={handleApprovalResponse}
      />
    </div>
  )
}
