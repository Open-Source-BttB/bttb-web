'use client'

import { useAuth } from '@/hooks'
import type { PublicTrialLimitError } from '@/lib/api/public.api'
import { UserAPI } from '@/lib/api/user.api'
import { Item, MessageItem } from '@/lib/assistant'
import { getPreference } from '@/lib/user/preferences'
import useConversationStore from '@/stores/useConversationStore'
import useIntroPreviewStore from '@/stores/useIntroPreviewStore'
import { MicIcon } from 'lucide-react'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PulsingDots } from '../ui'
import Message from './message'
import ModeUI from './mode-ui'
import ModeSelectorModal from './modes/ModeSelectorModal'
import Reasoning from './reasoning'
import ToolCall from './tool-call'
import { Agent, AGENT_INTRO_DEFAULT, ChatMode, ConversationMode } from './types'
import VirtualizedChatList from './virtualized-chat-list'
import { YoutubePlayerProvider } from './youtube-player-context'

interface ChatProps {
  conversationId: string
  agentId: string
  agent: Agent
  items: Item[]
  onSendMessage: (message: string) => void
  onRetryMessage: (messageItem: MessageItem) => void
  onApprovalResponse: (approve: boolean, id: string) => void
  isPublicChat?: boolean
  onTrialLimitReached?: (error: PublicTrialLimitError) => void
  publicTrialLimitMessage?: string | null
}

const DEFAULT_MODE = ChatMode.XAiMode
const SEND_INTRO_OPTION_DIRECTLY = true

const ChatContent: React.FC<ChatProps> = ({
  conversationId,
  agentId,
  agent,
  items: itemFromProps,
  onSendMessage,
  onRetryMessage,
  onApprovalResponse,
  isPublicChat,
  onTrialLimitReached,
  publicTrialLimitMessage,
}) => {
  const { user } = useAuth()
  const chatContainerRef = useRef<HTMLDivElement>(null)

  const userInteractionRef = useRef<boolean>(false)

  const itemsEndRef = useRef<HTMLDivElement>(null)
  const {
    isAssistantLoading,
    isAssistantStreaming,
    isReasoningStreaming,
    chatMode,
    chatMessages,
    setChatMessages,
    setConversationId,
    canSpeakHintVisible,
    requestComposerPrefill,
  } = useConversationStore()

  // const [selectedMode, setSelectedMode] = useState<ChatMode | null>(() => {
  //   const pref = user && getPreference<ChatMode>(user, 'chat_mode')
  //   if (!pref) {
  //     setTimeout(() => setIsModeModalOpen(true), 10)
  //   }
  //   return pref ?? null
  // })
  const [selectedMode, setSelectedMode] = useState<ChatMode | null>(DEFAULT_MODE)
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

  useEffect(() => {
    const send = (text: string) => {
      onSendMessage(text)
    }
    useIntroPreviewStore.getState().setSendFromIntroPreview(send)
    return () => {
      useIntroPreviewStore.getState().setSendFromIntroPreview(null)
    }
  }, [onSendMessage])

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
      setChatMessages([
        {
          type: 'message',
          role: 'assistant',
          content: [{ type: 'output_text', text: agent.intro?.trim() || AGENT_INTRO_DEFAULT }],
        },
      ])
    } else {
      setChatMessages(itemFromProps)
    }
  }, [conversationId, itemFromProps.length, agent.intro, setChatMessages, setConversationId])

  const introOptions = useMemo(() => {
    return (agent.intro_options ?? []).filter((option) => option?.prompt?.trim())
  }, [agent.intro_options])

  const hasUserMessages = useMemo(() => {
    return chatMessages.some((item) => item.type === 'message' && item.role === 'user')
  }, [chatMessages])

  const shouldShowIntroOptions = useMemo(() => {
    return introOptions.length > 0 && !hasUserMessages && chatMessages.length > 0
  }, [introOptions.length, hasUserMessages, chatMessages.length])

  const isLastItemAssistant = useMemo(() => {
    return (
      chatMessages.length > 0 &&
      chatMessages[chatMessages.length - 1].type === 'message' &&
      (chatMessages[chatMessages.length - 1] as MessageItem).role === 'assistant'
    )
  }, [chatMessages])

  // Signal that changes on every chatMessages update while reasoning is streaming,
  // so VirtualizedChatList scrolls to keep the growing reasoning bubble in view.
  const contentScrollSignal = useMemo(() => {
    if (!isReasoningStreaming) return undefined
    return chatMessages
  }, [isReasoningStreaming, chatMessages])

  const hasScrolledRef = useRef(false)
  const shouldStickToEnd = useMemo(() => {
    const itShould = (!hasScrolledRef.current && chatMessages.length > 0) || chatMode === ChatMode.Conversation
    if (hasScrolledRef.current && chatMessages.length > 0) {
      hasScrolledRef.current = true
    }
    return itShould
  }, [conversationId, chatMessages.length, chatMode])

  const scrollToEndSignal = useMemo(() => {
    if (!shouldStickToEnd) return undefined
    const lastItem = chatMessages[chatMessages.length - 1] as any
    const lastAssistantError =
      !!lastItem &&
      lastItem.type === 'message' &&
      lastItem.role === 'assistant' &&
      typeof lastItem.error === 'string' &&
      !!lastItem.error

    return `${chatMessages.length}:${lastAssistantError ? 'err' : 'ok'}:${isAssistantLoading ? 'loading' : 'idle'}`
  }, [shouldStickToEnd, chatMessages, isAssistantLoading])

  useEffect(() => {
    return () => {
      setChatMessages([])
    }
  }, [])

  return (
    <div ref={chatContainerRef} className="absolute inset-0 flex flex-col">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Quiet hint banner (absolute) */}
        {canSpeakHintVisible && (
          <div className="pointer-events-none absolute right-0 bottom-20 left-0 z-10 flex justify-center">
            <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-50 px-3 py-2 text-sm text-blue-900 shadow-sm">
              <MicIcon className="h-5 w-5 text-blue-500" aria-hidden="true" />
              <span>You can start speaking now</span>
            </div>
          </div>
        )}
        {/* Chat messages (virtualized) */}
        <VirtualizedChatList
          items={chatMessages}
          followOutput={true}
          scrollToEndSignal={scrollToEndSignal}
          contentScrollSignal={contentScrollSignal}
          className="mobile-scroll scrollbar-gutter-stable -mb-8 min-h-0 flex-1 overflow-y-auto pb-6"
          onReachTop={() => {
            /* TODO: wire paging when API available */
          }}
          renderItem={(item, index) => (
            <div
              className={`container mx-auto max-w-4xl px-3 py-2 ${
                index === chatMessages.length - 1 && isLastItemAssistant && userInteractionRef.current
                  ? 'chat-window-height'
                  : ''
              }`}
            >
              <div className="flex flex-col space-y-4">
                {item.type === 'reasoning' ? (
                  <Reasoning
                    message={item}
                    isActiveReasoningStream={isReasoningStreaming && index === chatMessages.length - 1}
                  />
                ) : item.type === 'tool_call' ? (
                  <ToolCall toolCall={item} />
                ) : item.type === 'message' ? (
                  <Message message={item} onRetry={onRetryMessage} />
                ) : null}

                {item.type === 'message' && item.role === 'assistant' && index === 0 && shouldShowIntroOptions && (
                  <ul className="ml-2 flex max-w-full list-none flex-col gap-2 md:max-w-[80%]" role="list">
                    {introOptions.map((option, optionIndex) => {
                      const introDisabled =
                        !option.prompt?.trim() ||
                        (SEND_INTRO_OPTION_DIRECTLY && (isAssistantLoading || isAssistantStreaming))
                      function handleIntroOptionActivate() {
                        const prompt = option.prompt?.trim()
                        if (!prompt) return
                        if (SEND_INTRO_OPTION_DIRECTLY) {
                          onSendMessage(prompt)
                          return
                        }
                        requestComposerPrefill(prompt)
                      }
                      return (
                        <li key={`${option.text}-${option.label}-${optionIndex}`} className="list-none">
                          <button
                            type="button"
                            disabled={introDisabled}
                            onClick={handleIntroOptionActivate}
                            className="flex w-full flex-col gap-1.5 rounded-lg border border-gray-200 bg-slate-50 px-3 py-2 text-left transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700/80"
                          >
                            <p className="text-xs leading-snug text-slate-700 dark:text-slate-200">
                              {option.text || 'Option'}
                            </p>
                            <div className="flex w-full justify-end">
                              <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--color-brand)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-brand-foreground)]">
                                {option.label?.trim() || 'Use'}
                              </span>
                            </div>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}

                {index === chatMessages.length - 1 &&
                  isAssistantLoading &&
                  !(item.type === 'reasoning' && isReasoningStreaming) && (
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

        {/* Mode area - fixed at bottom */}
        <div className="pb-safe mx-auto mb-3 w-full max-w-4xl shrink-0 px-3">
          {
            <ModeUI
              mode={selectedMode || DEFAULT_MODE}
              conversationId={conversationId}
              agentId={agentId}
              isPublicChat={isPublicChat}
              onTrialLimitReached={onTrialLimitReached}
              publicTrialLimitMessage={publicTrialLimitMessage}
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
        mode={selectedMode || DEFAULT_MODE}
        onClose={() => {
          setIsModeModalOpen(false)
          if (!selectedMode) {
            handleSelectMode(DEFAULT_MODE)
          }
        }}
        onSelect={handleSelectMode}
        userRole={user?.role}
      />
    </div>
  )
}

const Chat: React.FC<ChatProps> = (props) => {
  return (
    <YoutubePlayerProvider>
      <ChatContent {...props} />
    </YoutubePlayerProvider>
  )
}

export default Chat
