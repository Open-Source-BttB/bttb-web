'use client'

import { ChatAPI } from '@/api/chat.api'
import { PulsingDots } from '@/ui'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'

import ConversationMode from './modes/ConversationMode'
import ModeSelectorModal from './modes/ModeSelectorModal'
import MultiMode from './modes/MultiMode'
import PushToTalkMode from './modes/PushToTalkMode'
import TextMode from './modes/TextMode'

import { ChatMessage, ChatMode } from './types'

interface ChatProps {
  conversationId: string
  agentId: string
  messages: ChatMessage[]
}

export function Chat({ conversationId, agentId, messages }: ChatProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [userMessages, setUserMessages] = useState<ChatMessage[]>(messages)
  const [assistantMessage, setAssistantMessage] = useState<string | null>(null)
  const [welcomeMessage, setWelcomeMessage] = useState<ChatMessage | null>(null)
  const [expandedMemories, setExpandedMemories] = useState<Set<string>>(new Set())
  const [selectedMode, setSelectedMode] = useState<ChatMode | null>(() => {
    try {
      const stored = localStorage.getItem('bttb-ai-chat-mode') as ChatMode | null
      console.log('stored', stored)

      return stored || null
    } catch {
      return null
    }
  })
  const [isModeModalOpen, setIsModeModalOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const assistantHadError = useRef<boolean>(false)

  // const { isAdmin } = useAuth();
  // get access to all users
  const isAdmin = true

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'instant' })
  }

  const updateUserMessages = useCallback(async () => {
    // const freshMessages = await ChatAPI.getMessages(conversationId)
    // setUserMessages(freshMessages)
    // const lastMessage = freshMessages[freshMessages.length - 1]
    // if (lastMessage?.role === 'assistant' && lastMessage.content.length > 0) {
    //   setAssistantMessage(lastMessage.content)
    // }
    // if (welcomeMessage) {
    //   setWelcomeMessage(null)
    // }
    // setIsSending(false)
  }, [conversationId])

  const saveVoiceChatMessage = useCallback(
    async (message: string, role: 'user' | 'assistant') => {
      const userMessage: ChatMessage = {
        id: `temp-${Date.now()}`,
        content: message,
        role: role,
        user_id: '0',
        conversation_id: conversationId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      // Immediately show tyhe mesages but only for assistant; user onse are handle in appendToUserMessages
      if (role === 'assistant') {
        setUserMessages((prev) => [...prev, userMessage])
      }

      try {
        assistantHadError.current = false
        await ChatAPI.saveVoiceChatMessage({
          message: message,
          conversation_id: conversationId,
          role: role,
        })
      } catch (err) {
        console.error('Failed to save voice chat message:', err)
        setError('Failed to save voice chat message. Please try again.')
        assistantHadError.current = true
      } finally {
        updateUserMessages()
      }
    },
    [conversationId, userMessages, welcomeMessage]
  )

  const sendMessage = useCallback(
    async (message: string) => {
      const userMessage: ChatMessage = {
        id: `temp-${Date.now()}`,
        content: message,
        role: 'user',
        user_id: '0',
        conversation_id: conversationId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      setIsSending(true)
      setError(null)
      // Immediately show the user's message
      setUserMessages((prev) => [...prev, userMessage])

      try {
        assistantHadError.current = false
        await ChatAPI.sendMessage({
          message: userMessage.content,
          conversation_id: conversationId,
          welcome_message: welcomeMessage?.content,
        })
      } catch (err) {
        console.error('Failed to send message:', err)
        setError('Failed to send message. Please try again.')
        assistantHadError.current = true
      } finally {
        updateUserMessages()
      }
    },
    [conversationId, userMessages, welcomeMessage]
  )

  const retryMessage = useCallback(
    async (message: ChatMessage) => {
      try {
        assistantHadError.current = false
        setIsSending(true)
        setError(null)
        // Add a delay before retrying the message
        await new Promise((resolve) => setTimeout(resolve, 500))
        await ChatAPI.sendMessage({
          message: message.content,
          conversation_id: conversationId,
          message_id: message.id,
          retry: true,
        })
      } catch (e) {
        console.error('Retry failed', e)
        assistantHadError.current = true
      } finally {
        updateUserMessages()
      }
    },
    [conversationId]
  )

  const appendToUserMessages = useCallback((text: string) => {
    setUserMessages((prev) => {
      const userMessage: ChatMessage = {
        id: `temp-${Date.now()}`,
        content: text,
        role: 'user',
        user_id: '0',
        conversation_id: conversationId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      if (prev.length === 0) {
        return [userMessage]
      }
      const lastMessage = prev[prev.length - 1]
      if (lastMessage.role === 'user') {
        lastMessage.content = text
        return [...prev]
      }

      return [...prev, userMessage]
    })
  }, [])

  useEffect(() => {
    const loadInitialMessage = async () => {
      if (userMessages.length === 0 && selectedMode !== ChatMode.Conversation) {
        setIsLoading(true)
        try {
          const welcomeMessage = await ChatAPI.getInitialMessage(agentId)
          setWelcomeMessage(welcomeMessage)
          setUserMessages([welcomeMessage])
        } catch (err) {
          console.error('Failed to load initial message:', err)
          setError('Failed to load initial message. Please refresh the page.')
        } finally {
          setIsLoading(false)
        }
      }
    }
    loadInitialMessage()
  }, [userMessages?.length, agentId, conversationId, selectedMode])

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom()
  }, [userMessages])

  const Messages = useMemo(() => {
    return userMessages.map((message) => (
      <div key={message.id} className="flex flex-col">
        <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          <div
            className={`${message.role === 'user' ? 'max-w-[80%]' : 'max-w-full md:max-w-[80%]'} ${
              message.role === 'user'
                ? 'rounded-[20px] rounded-br-[5px] bg-indigo-500 text-white'
                : 'markdown-body rounded-[20px] rounded-bl-[5px] bg-white text-gray-900 dark:bg-gray-900 dark:text-white'
            } px-6 py-4 break-words`}
          >
            {message.role === 'user' ? (
              message.content
            ) : (
              <div className="markdown-body prose prose-sm max-w-none break-words dark:prose-invert">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                  {message.content}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </div>

        {/* Retry if user message token_count === 0 (no AI response recorded) */}
        {message.role === 'user' && message.token_count === 0 && !isSending && (
          <div className="mt-1 flex justify-end">
            <button
              onClick={() => retryMessage(message)}
              className="flex items-center gap-1 rounded px-2 py-1 text-xs text-amber-600 transition-colors hover:text-amber-800 dark:text-amber-300 dark:hover:text-amber-200"
            >
              <RotateCcw className="h-4 w-4" /> Retry
            </button>
          </div>
        )}
        {/* Assistant warning bubble if last operation had an error */}
        {assistantHadError.current && message.role === 'user' && message.token_count === 0 && !isSending && (
          <div className="mt-2 flex justify-start">
            <div className="flex max-w-full items-start gap-2 rounded-[16px] rounded-bl-[5px] border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 md:max-w-[80%] dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <div className="text-sm">
                There was an issue processing the request. Please tap <span className="font-medium">Retry</span> to try
                again. If the problem persists, contact support.
              </div>
            </div>
          </div>
        )}
      </div>
    ))
  }, [userMessages, isSending, assistantHadError])

  const ModeUI = useMemo(() => {
    switch (selectedMode) {
      case ChatMode.Conversation:
        return (
          <ConversationMode
            conversationId={conversationId}
            agentId={agentId}
            appendToUserMessages={appendToUserMessages}
            saveVoiceChatMessage={saveVoiceChatMessage}
            onSendText={sendMessage}
            onOpenChangeMode={() => setIsModeModalOpen(true)}
            autoStartSession={true}
          />
        )
      case ChatMode.PushToTalk:
        return (
          <PushToTalkMode
            conversationId={conversationId}
            agentId={agentId}
            onSendText={sendMessage}
            assistantMessage={assistantMessage}
            speakBack={true}
            onOpenChangeMode={() => setIsModeModalOpen(true)}
          />
        )
      case ChatMode.PushToTalkToText:
        return (
          <PushToTalkMode
            conversationId={conversationId}
            agentId={agentId}
            onSendText={sendMessage}
            speakBack={false}
            onOpenChangeMode={() => setIsModeModalOpen(true)}
          />
        )
      case ChatMode.MultiMode:
        return (
          <MultiMode
            conversationId={conversationId}
            agentId={agentId}
            onSendText={sendMessage}
            appendToUserMessages={appendToUserMessages}
            saveVoiceChatMessage={saveVoiceChatMessage}
            assistantMessage={assistantMessage}
            setAssistantMessage={setAssistantMessage}
            onOpenChangeMode={() => setIsModeModalOpen(true)}
          />
        )
      case ChatMode.Text:
      default:
        return (
          <TextMode
            conversationId={conversationId}
            agentId={agentId}
            onSendText={sendMessage}
            onOpenChangeMode={() => setIsModeModalOpen(true)}
          />
        )
    }
  }, [selectedMode, conversationId, agentId, assistantMessage, sendMessage, appendToUserMessages, saveVoiceChatMessage])

  const handleSelectMode = useCallback((mode: ChatMode) => {
    setSelectedMode(mode)
    setAssistantMessage(null)
    try {
      localStorage.setItem('bttb-ai-chat-mode', mode)
    } catch {}
  }, [])

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 flex flex-col">
        {/* Chat messages */}
        <div className="scrollbar-gutter-stable -mb-8 flex-1 overflow-y-auto pb-6">
          <div className="container mx-auto max-w-4xl px-2 py-4">
            <div className="flex flex-col space-y-4">
              {!isLoading && <div className="space-y-4">{Messages}</div>}

              {(isLoading || isSending) && (
                <div className="flex justify-start">
                  <div className="rounded-[20px] rounded-bl-[5px] bg-white p-4 dark:bg-gray-800">
                    <PulsingDots />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>

        {/* Mode area */}
        <div className="mx-auto mb-3 w-full max-w-4xl px-2">{ModeUI}</div>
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
