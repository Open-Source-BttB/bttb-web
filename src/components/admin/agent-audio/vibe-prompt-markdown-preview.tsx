'use client'

import { normalizePreviewMarkdownSource } from '@/lib/agent-audio/preview-markdown'
import clsx from 'clsx'
import type { ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'

const REMARK_PLUGINS = [remarkGfm, remarkBreaks]
const REHYPE_PLUGINS = [rehypeHighlight]

const PROSE =
  'markdown-body prose prose-sm max-w-none break-words text-slate-900 dark:prose-invert dark:text-slate-100 prose-headings:mt-3 prose-headings:mb-1 prose-p:my-2 prose-p:leading-relaxed prose-pre:my-2 prose-pre:bg-slate-100 prose-pre:text-slate-900 dark:prose-pre:bg-slate-800 dark:prose-pre:text-slate-100'

interface Props {
  source: string
  /** e.g. max-h-48 overflow-y-auto for list cards */
  className?: string
  emptyFallback?: ReactNode
}

/**
 * Renders vibe / prompt text as GFM markdown with line breaks (remark-breaks).
 */
export function VibePromptMarkdownPreview({ source, className, emptyFallback = null }: Props) {
  const trimmed = source.trim()
  if (!trimmed) {
    return <>{emptyFallback}</>
  }
  return (
    <div className={clsx(PROSE, className)}>
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={REHYPE_PLUGINS}>
        {normalizePreviewMarkdownSource(source)}
      </ReactMarkdown>
    </div>
  )
}
