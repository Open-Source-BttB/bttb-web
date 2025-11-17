'use client'

import { MessageItem } from '@/lib/assistant'
import { splitTextByYouTubeIds, type TextSegment } from '@/lib/utils/youtube-utils'
import useConversationStore from '@/stores/useConversationStore'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import React, { useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import { InlineYoutubePlayer } from './inline-youtube-player'

interface MessageProps {
  message: MessageItem
  onRetry: (message: MessageItem) => void
}

const Message: React.FC<MessageProps> = ({ message, onRetry }) => {
  const { content, role } = message
  const { isAssistantLoading } = useConversationStore()

  const textContent = content[0]?.text || ''

  // Split text into segments (text and YouTube IDs) for inline rendering
  const textSegments = useMemo(() => {
    if (role === 'assistant') {
      return splitTextByYouTubeIds(textContent)
    }
    return [{ type: 'text' as const, content: textContent }]
  }, [textContent, role])

  const renderTtfb = () => {
    if (role !== 'assistant') return null
    const ttfb = (message as any).ttfbMs as number | undefined
    if (typeof ttfb !== 'number') return null
    const ms = ttfb
    const formatted = ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} s`
    return <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">{`TTFB: ${formatted}`}</div>
  }

  return (
    <div className="flex flex-col overflow-x-auto">
      <div className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
        <div
          className={`${role === 'user' ? 'max-w-[80%]' : 'max-w-full md:max-w-[80%]'} ${
            role === 'user'
              ? 'rounded-[20px] rounded-br-[5px] bg-indigo-500 px-6 text-white dark:bg-indigo-600'
              : 'markdown-body rounded-[20px] rounded-bl-[5px] bg-white text-gray-900 dark:bg-zinc-900 dark:text-white'
          } px-0 py-4 break-words md:px-6`}
        >
          {role === 'user' ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
              {content[0].text}
            </ReactMarkdown>
          ) : (
            <div className="flex flex-col">
              <div className="w-full md:w-auto md:max-w-[80%]">{renderTtfb()}</div>
              <div className="markdown-body prose prose-sm max-w-none break-words dark:prose-invert">
                {textSegments.map((segment, index) => {
                  if (segment.type === 'youtube' && segment.videoId) {
                    return (
                      <InlineYoutubePlayer
                        key={`${message.id}-${segment.videoId}-${index}`}
                        videoId={segment.videoId}
                        playerId={`${message.id}-${segment.videoId}-${index}`}
                      />
                    )
                  }
                  // Render text segments with ReactMarkdown, but only if there's content
                  if (!segment.content.trim()) {
                    return null
                  }
                  return (
                    <ReactMarkdown key={`text-${index}`} remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                      {segment.content}
                    </ReactMarkdown>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Retry if message has an error */}
      {message.error && (
        <div className="mt-1 flex justify-end">
          <button
            onClick={() => onRetry(message)}
            className="flex items-center gap-1 rounded px-2 py-1 text-xs text-amber-600 transition-colors hover:text-amber-800 dark:text-amber-300 dark:hover:text-amber-200"
          >
            <RotateCcw className="h-4 w-4" /> Retry
          </button>
        </div>
      )}
      {/* Warning bubble if message has an error */}
      {message.error && !isAssistantLoading && (
        <div className={`mt-2 flex ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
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
  )
}

export default Message
