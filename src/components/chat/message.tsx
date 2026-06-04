'use client'

import { ChatAPI } from '@/lib/api/chat.api'
import { MessageItem } from '@/lib/assistant'
import { formatDateTimeInCentralTime } from '@/lib/utils/date-time-utils'
import {
  mapMilestoneToProgressEvent,
  markProgressEventSent,
  shouldSendProgressEvent,
} from '@/lib/utils/video-progress-utils'
import { splitTextByYouTubeIds, type TextSegment } from '@/lib/utils/youtube-utils'
import useConversationStore from '@/stores/useConversationStore'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import React, { useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import { type VideoPlayerEvent } from '../VideoPlayer'
import { InlineYoutubePlayer } from './inline-youtube-player'
import TrialLimitMessage from './trial-limit-message'

interface MessageProps {
  message: MessageItem
  onRetry: (message: MessageItem) => void
}

const Message: React.FC<MessageProps> = ({ message, onRetry }) => {
  const { content, role } = message
  const { isAssistantLoading, conversationId } = useConversationStore()

  const textContent = content[0]?.text || ''
  const isTrialLimitMessage = Boolean((message as { publicTrialLimit?: boolean }).publicTrialLimit)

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

  const renderTimestamp = () => {
    if (!message.created_at) return null
    const formatted = formatDateTimeInCentralTime(new Date(message.created_at), 'MM/dd · HH:mm:ss zzz')
    return <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">{formatted}</div>
  }

  const handleRelatedVideoEvent = React.useCallback(
    async (videoId: string, event: VideoPlayerEvent) => {
      if (!conversationId) {
        return
      }

      const progressEvent = mapMilestoneToProgressEvent(event, {
        includeReady: true,
      })
      if (!progressEvent) {
        return
      }

      const scope = `related-video:${conversationId}`
      if (!shouldSendProgressEvent(scope, videoId, progressEvent)) {
        return
      }

      try {
        await ChatAPI.postRelatedVideoProgress({
          yt_video_id: videoId,
          conversation_id: conversationId,
          event: progressEvent,
        })
        markProgressEventSent(scope, videoId, progressEvent)
      } catch (error) {
        console.error('Failed to post related video progress', error)
      }
    },
    [conversationId]
  )

  if (isTrialLimitMessage) {
    return <TrialLimitMessage text={textContent} />
  }

  return (
    <div className="flex flex-col overflow-x-auto">
      {/* Timestamp && TTFB */}

      {role === 'user' ? (
        <div className="mt-1 flex justify-end">{renderTimestamp()}</div>
      ) : (
        <div className="mt-1 flex justify-start">
          {renderTtfb()}
          {renderTimestamp()}
        </div>
      )}

      <div className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
        <div
          className={`${role === 'user' ? 'max-w-[80%]' : 'max-w-full md:max-w-[80%]'} ${
            role === 'user'
              ? 'rounded-[20px] rounded-br-[5px] bg-blue-500 px-6 py-3 text-white dark:bg-blue-500'
              : 'markdown-body rounded-[20px] rounded-bl-[5px] bg-white text-gray-900 dark:bg-zinc-900 dark:text-white'
          } break-words`}
        >
          {role === 'user' ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
              {content[0].text}
            </ReactMarkdown>
          ) : (
            <div className="flex flex-col">
              <div className="markdown-body prose prose-sm max-w-none break-words dark:prose-invert">
                {textSegments.map((segment, index) => {
                  if (segment.type === 'youtube' && segment.videoId) {
                    const videoId = segment.videoId
                    return (
                      <InlineYoutubePlayer
                        key={`${message.id}-${segment.videoId}-${index}`}
                        videoId={videoId}
                        playerId={`${message.id}-${segment.videoId}-${index}`}
                        onEvent={(event) => handleRelatedVideoEvent(videoId, event)}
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
              {/* There was an issue processing the request. Please tap <span className="font-medium">Retry</span> to try
              again. If the problem persists, contact support. */}
              {message.error}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Message
