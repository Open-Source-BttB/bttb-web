import { MessageItem, ReasoningItem } from '@/lib/assistant'
import useConversationStore from '@/stores/useConversationStore'
import React, { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'

interface ReasoningProps {
  message: ReasoningItem | MessageItem
}

const Reasoning: React.FC<ReasoningProps> = ({ message }) => {
  const { isAssistantLoading } = useConversationStore()
  const content = (message as any).content as { text?: string }[]

  const [isExpanded, setIsExpanded] = useState(false)
  const [isOverflowing, setIsOverflowing] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)
  const combinedText = (content || []).map((c) => (typeof c?.text === 'string' ? c.text : '')).join('\n\n')

  const renderTtfb = () => {
    const ttfb = (message as any).ttfbMs as number | undefined
    if (typeof ttfb !== 'number') return null
    const ms = ttfb
    const formatted = ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} s`
    return <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">{`TTFB: ${formatted}`}</div>
  }

  useEffect(() => {
    if (!contentRef.current || isExpanded) return
    const el = contentRef.current
    const overflowing = el.scrollHeight > el.clientHeight + 1
    setIsOverflowing(overflowing)
  }, [combinedText, isExpanded])

  const clampStyle = !isExpanded
    ? {
        display: '-webkit-box',
        WebkitLineClamp: 3 as any,
        WebkitBoxOrient: 'vertical' as any,
        overflow: 'hidden',
      }
    : undefined

  const renderLoadingDots = () => {
    if (!isAssistantLoading) return null
    return (
      <div
        className="mt-1 flex items-center gap-1 pl-2 text-xs text-gray-400 dark:text-gray-500"
        aria-live="polite"
        aria-busy="true"
      >
        <span className="sr-only">Generating</span>
        <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
        <span
          className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current"
          style={{ animationDelay: '0.2s' }}
        />
        <span
          className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current"
          style={{ animationDelay: '0.4s' }}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col overflow-x-auto">
      <div className={`flex justify-start`}>
        <div
          className={`markdown-body max-w-full rounded-[20px] rounded-bl-[5px] bg-gray-100 px-6 py-2 break-words text-gray-900 md:max-w-[80%] dark:bg-gray-900 dark:text-white`}
        >
          <div className="flex flex-col">
            <div className="w-full md:w-auto md:max-w-[80%]">{renderTtfb()}</div>
            <div className="markdown-body prose prose-sm max-w-none break-words dark:prose-invert">
              {/* Small label */}
              <div className="mb-1 text-[10px] tracking-wide text-gray-400 uppercase dark:text-gray-500">Reasoning</div>
              <div
                ref={contentRef}
                style={clampStyle}
                className="text-xs leading-snug text-gray-600 dark:text-gray-300"
              >
                {(content || []).map((chunk, idx) => (
                  <div key={idx} className="mb-2 last:mb-0">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                      {chunk?.text || ''}
                    </ReactMarkdown>
                  </div>
                ))}
              </div>
              {(isOverflowing || isExpanded) && (
                <div className="mt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsExpanded((v) => !v)}
                    aria-expanded={isExpanded}
                    className="flex items-center gap-1 rounded px-1 text-[10px] text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="h-3 w-3"
                      aria-hidden="true"
                    >
                      {isExpanded ? (
                        <path d="M5.23 12.27a.75.75 0 0 0 1.06 0L10 8.56l3.71 3.71a.75.75 0 1 0 1.06-1.06l-4.24-4.25a.75.75 0 0 0-1.06 0L5.23 11.2a.75.75 0 0 0 0 1.06z" />
                      ) : (
                        <path d="M14.77 7.73a.75.75 0 0 0-1.06 0L10 11.44 6.29 7.73a.75.75 0 1 0-1.06 1.06l4.24 4.25a.75.75 0 0 0 1.06 0l4.24-4.25a.75.75 0 0 0 0-1.06z" />
                      )}
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {renderLoadingDots()}
    </div>
  )
}

export default Reasoning
