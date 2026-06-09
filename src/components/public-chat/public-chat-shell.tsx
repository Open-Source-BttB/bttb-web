'use client'

import Chat from '@/components/chat/chat'
import TrialLimitMessage from '@/components/chat/trial-limit-message'
import type { Agent } from '@/components/chat/types'
import type { SSEData } from '@/lib/api/api'
import { PublicAPI, PublicTrialLimitError } from '@/lib/api/public.api'
import type { ChatInput, Item, MessageItem, ReasoningItem } from '@/lib/assistant'
import useConversationStore from '@/stores/useConversationStore'
import { useCallback, useEffect, useState } from 'react'

interface PublicChatShellProps {
  agent: Agent
}

const EMPTY_CHAT_ITEMS: Item[] = []

function buildTrialLimitMessageText(messageFromApi?: string | null) {
  return (messageFromApi || "You've reached the trial message limit. Create an account to continue.").trim()
}

function buildTrialLimitAssistantItem(messageFromApi?: string | null): MessageItem {
  return {
    type: 'message',
    role: 'assistant',
    content: [
      {
        type: 'output_text',
        text: buildTrialLimitMessageText(messageFromApi),
      },
    ],
    ...({ publicTrialLimit: true } as any),
  } as MessageItem
}

async function processPublicMessage(conversationId: string) {
  const {
    chatMessages,
    chatInput,
    setChatMessages,
    setAssistantLoading,
    setAssistantStreaming,
    setReasoningStreaming,
    spokenPlayerRef,
    speakBackEnabled,
  } = useConversationStore.getState()

  const player = spokenPlayerRef?.current

  setReasoningStreaming(false)

  let assistantMessageContent = ''
  let assistantReasoningSummaryContent = ''

  const requestStart = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()
  let firstByteCaptured = false
  let computedTtfb: number | undefined

  const captureTimeToFirstByte = () => {
    if (!firstByteCaptured) {
      firstByteCaptured = true
      const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()
      computedTtfb = Math.round(now - requestStart)
    }
  }

  const isLastAssistantMessage = (item: Item) =>
    !!item && item.type === 'message' && (item as MessageItem).role === 'assistant'

  const isLastAssistantReasoning = (item: Item) => !!item && item.type === 'reasoning'

  const onMessage = (turndata: SSEData): void => {
    const { event, data } = turndata

    switch (event) {
      case 'response.completed':
        setAssistantStreaming(false)
        if (assistantMessageContent.length > 0) {
          setReasoningStreaming(false)
        }
        if (speakBackEnabled && player) {
          player.flush()
        }
        break

      case 'response.output_text.delta': {
        setReasoningStreaming(false)
        const partial = typeof data.delta === 'string' ? data.delta : ''
        assistantMessageContent += partial
        captureTimeToFirstByte()
        setAssistantStreaming(true)
        if (speakBackEnabled && player) {
          player.addDelta(partial)
        }

        const lastItem = chatMessages[chatMessages.length - 1]
        if (isLastAssistantMessage(lastItem)) {
          const contentItem = (lastItem as MessageItem).content[0]
          if (contentItem && contentItem.type === 'output_text') {
            contentItem.text = assistantMessageContent
          }
          if (computedTtfb !== undefined && (lastItem as MessageItem).ttfbMs === undefined) {
            ;(lastItem as MessageItem).ttfbMs = computedTtfb
          }
        } else {
          chatMessages.push({
            type: 'message',
            role: 'assistant',
            content: [{ type: 'output_text', text: assistantMessageContent }],
            ...(computedTtfb !== undefined ? { ttfbMs: computedTtfb } : {}),
          } as MessageItem)
        }
        setChatMessages([...chatMessages])
        setAssistantLoading(false)
        break
      }

      case 'response.reasoning_summary_part.added':
        if (assistantReasoningSummaryContent.length > 0) {
          assistantReasoningSummaryContent += '\n\n---\n\n'
        }
        break

      case 'response.reasoning_summary_text.delta': {
        setReasoningStreaming(true)
        const partial = typeof data.delta === 'string' ? data.delta : ''
        assistantReasoningSummaryContent += partial

        const lastItem = chatMessages[chatMessages.length - 1]
        if (isLastAssistantReasoning(lastItem)) {
          const contentItem = (lastItem as ReasoningItem).content[0]
          if (contentItem && contentItem.type === 'summary_text') {
            contentItem.text = assistantReasoningSummaryContent
          }
        } else {
          chatMessages.push({
            type: 'reasoning',
            content: [{ type: 'summary_text', text: assistantReasoningSummaryContent }],
          } as ReasoningItem)
        }
        setChatMessages([...chatMessages])
        setAssistantLoading(false)
        break
      }

      case 'response.reasoning_summary_text.done':
        break

      case 'error': {
        const messageText =
          (data && (data.error || data.message)) || (typeof data === 'string' ? data : JSON.stringify(data))

        const lastItem = chatMessages[chatMessages.length - 1]
        if (isLastAssistantMessage(lastItem)) {
          ;(lastItem as MessageItem).error = messageText
        } else {
          chatMessages.push({
            type: 'message',
            role: 'assistant',
            content: [{ type: 'output_text', text: '' }],
            error: messageText,
          } as MessageItem)
        }
        setChatMessages([...chatMessages])
        setAssistantLoading(false)
        setAssistantStreaming(false)
        setReasoningStreaming(false)
        if (player) player.reset()
        break
      }
    }
  }

  await PublicAPI.turnResponse(conversationId, chatInput, onMessage)
}

export default function PublicChatShell({ agent }: PublicChatShellProps) {
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [chatItems, setChatItems] = useState<Item[]>(EMPTY_CHAT_ITEMS)
  const [initializing, setInitializing] = useState(true)
  const [initError, setInitError] = useState<string | null>(null)
  const [initTrialLimitMessage, setInitTrialLimitMessage] = useState<string | null>(null)
  const [trialLimitMessage, setTrialLimitMessage] = useState<string | null>(null)

  const { addChatMessage, setAssistantLoading, setChatInput } = useConversationStore()

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const conv = await PublicAPI.createConversation(agent.id, `Trial — ${agent.name}`)
        if (cancelled) return
        setConversationId(conv.id)

        const messages = await PublicAPI.getMessages(conv.id)
        if (!cancelled) setChatItems(messages)
      } catch (e) {
        if (!cancelled) {
          if (e instanceof PublicTrialLimitError) {
            setInitTrialLimitMessage(e.message)
          } else {
            setInitError(e instanceof Error ? e.message : 'Failed to start trial chat')
          }
        }
      } finally {
        if (!cancelled) setInitializing(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [agent.id, agent.name])

  const showTrialLimitWarning = useCallback(
    (messageFromApi?: string | null) => {
      setTrialLimitMessage(messageFromApi || null)
      const { chatMessages } = useConversationStore.getState()
      const alreadyPresent = chatMessages.some(
        (item) => item.type === 'message' && (item as any).publicTrialLimit === true
      )
      if (!alreadyPresent) {
        addChatMessage(buildTrialLimitAssistantItem(messageFromApi))
      }
    },
    [addChatMessage]
  )

  const handleTrialLimitError = useCallback(
    (error: PublicTrialLimitError) => {
      showTrialLimitWarning(error.message)
    },
    [showTrialLimitWarning]
  )

  const handleSendMessage = useCallback(
    async (message: string) => {
      message = message.trim()
      if (!message) return

      const userItem: Item = {
        type: 'message',
        role: 'user',
        content: [{ type: 'input_text', text: message }],
      }

      if (!conversationId) return

      addChatMessage(userItem)

      if (trialLimitMessage != null) {
        showTrialLimitWarning(trialLimitMessage)
        return
      }

      try {
        setAssistantLoading(true)
        setChatInput({ text: message })
        await processPublicMessage(conversationId)
      } catch (error) {
        if (error instanceof PublicTrialLimitError) {
          handleTrialLimitError(error)
        } else {
          console.error('Error processing public message:', error)
        }
      } finally {
        setAssistantLoading(false)
      }
    },
    [
      addChatMessage,
      conversationId,
      handleTrialLimitError,
      showTrialLimitWarning,
      setAssistantLoading,
      setChatInput,
      trialLimitMessage,
    ]
  )

  const handleRetryMessage = useCallback(
    async (messageItem: MessageItem) => {
      if (!conversationId) return

      if (trialLimitMessage != null) {
        showTrialLimitWarning(trialLimitMessage)
        return
      }

      try {
        setAssistantLoading(true)
        messageItem.error = undefined
        setChatInput({ message_id: messageItem.id })
        await processPublicMessage(conversationId)
      } catch (error) {
        if (error instanceof PublicTrialLimitError) {
          handleTrialLimitError(error)
        } else {
          console.error('Error retrying public message:', error)
        }
      } finally {
        setAssistantLoading(false)
      }
    },
    [conversationId, handleTrialLimitError, showTrialLimitWarning, setAssistantLoading, setChatInput, trialLimitMessage]
  )

  const handleApprovalResponse = useCallback(async () => {
    // No tool/approval flow in public chat
  }, [])

  if (initializing) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">Starting trial chat…</p>
      </div>
    )
  }

  if (initTrialLimitMessage) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          <TrialLimitMessage text={initTrialLimitMessage} />
        </div>
      </div>
    )
  }

  if (initError || !conversationId) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <p className="text-center text-sm text-red-600 dark:text-red-400">
          {initError || 'Could not start trial chat'}
        </p>
      </div>
    )
  }

  return (
    <div className="chat-main-column relative flex min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-900">
      <Chat
        conversationId={conversationId}
        agentId={agent.id}
        agent={agent}
        items={chatItems}
        isPublicChat
        onTrialLimitReached={handleTrialLimitError}
        publicTrialLimitMessage={trialLimitMessage}
        onSendMessage={handleSendMessage}
        onRetryMessage={handleRetryMessage}
        onApprovalResponse={handleApprovalResponse}
      />
    </div>
  )
}
