import { MessageItem, ReasoningItem } from '@/lib/assistant'
import React, { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'

const thinkingStyles = `
  @keyframes thinkingChar {
    0%, 100% {
      color: rgb(100 116 139);
    }
    50% {
      color: rgb(79 70 229);
    }
  }

  .thinking-char {
    animation: thinkingChar 1.2s ease-in-out infinite;
  }

  .dark .thinking-char {
    animation-name: thinkingCharDark;
  }

  @keyframes thinkingCharDark {
    0%, 100% {
      color: rgb(148 163 184);
    }
    50% {
      color: rgb(129 140 248);
    }
  }
`

interface ReasoningProps {
  message: ReasoningItem | MessageItem
  /** Last row + reasoning SSE active — tail-scroll window + Thinking label */
  isActiveReasoningStream?: boolean
}

const THINKING_LABEL = 'Thinking…'

const Reasoning: React.FC<ReasoningProps> = ({ message, isActiveReasoningStream = false }) => {
  const content = (message as ReasoningItem).content as { text?: string }[]

  const [isExpanded, setIsExpanded] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const combinedText = (content || []).map((c) => (typeof c?.text === 'string' ? c.text : '')).join('\n\n')

  useEffect(() => {
    if (isActiveReasoningStream) return
    setIsExpanded(false)
  }, [isActiveReasoningStream])

  useEffect(() => {
    if (!isActiveReasoningStream) return
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [combinedText, isActiveReasoningStream])

  const renderTtfb = () => {
    const ttfb = (message as ReasoningItem & { ttfbMs?: number }).ttfbMs as number | undefined
    if (typeof ttfb !== 'number') return null
    const ms = ttfb
    const formatted = ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} s`
    return <div className="mb-1 text-xs text-slate-500 dark:text-slate-400">{`TTFB: ${formatted}`}</div>
  }

  const markdownBody = (
    <div className="reasoning-prose markdown-body prose prose-sm max-w-none break-words dark:prose-invert">
      {(content || []).map((chunk, idx) => (
        <div key={idx} className="mb-2 last:mb-0">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
            {chunk?.text || ''}
          </ReactMarkdown>
        </div>
      ))}
    </div>
  )

  const renderThinkingLabel = () => (
    <>
      <style>{thinkingStyles}</style>
      <div className="mt-2 flex items-center gap-0.5 text-xs font-medium" aria-live="polite" aria-busy="true">
        <span className="sr-only">Thinking</span>
        {[...THINKING_LABEL].map((ch, i) => (
          <span key={`${i}-${ch}`} className="thinking-char inline-block" style={{ animationDelay: `${i * 0.09}s` }}>
            {ch}
          </span>
        ))}
      </div>
    </>
  )

  return (
    <div className="flex flex-col overflow-x-auto">
      <div className="flex justify-start">
        <div
          className={`markdown-body max-w-full rounded-[20px] rounded-bl-[5px] border border-gray-200 bg-slate-50 px-4 py-2 break-words text-slate-900 md:max-w-[80%] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100`}
        >
          <div className="flex flex-col">
            <div className="w-full md:w-auto md:max-w-[80%]">{renderTtfb()}</div>
            {isActiveReasoningStream ? (
              <>
                <div className="mb-1 text-[10px] tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Reasoning
                </div>
                <div className="relative">
                  <div
                    ref={scrollRef}
                    className="-mr-4 max-h-[200px] overflow-y-auto overscroll-contain [mask-image:linear-gradient(to_bottom,transparent,black_48px)] text-xs leading-snug text-slate-600 [-webkit-mask-image:linear-gradient(to_bottom,transparent,black_48px)] dark:text-slate-300"
                  >
                    <div className="pr-3">{markdownBody}</div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="mt-1 flex justify-start">
                  <button
                    type="button"
                    onClick={() => setIsExpanded((v) => !v)}
                    aria-expanded={isExpanded}
                    className="flex items-center gap-1 rounded px-1 py-1 text-xs text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    <span>{isExpanded ? 'Hide reasoning' : 'Show reasoning'}</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    >
                      <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06z" />
                    </svg>
                  </button>
                </div>
                {isExpanded ? (
                  <div className="mt-2 -mr-4 max-h-[min(70vh,480px)] overflow-y-auto text-xs leading-snug text-slate-600 dark:text-slate-300">
                    <div className="pr-3">{markdownBody}</div>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
      {isActiveReasoningStream ? renderThinkingLabel() : null}
    </div>
  )
}

export default Reasoning
