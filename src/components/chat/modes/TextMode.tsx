'use client'

import { ArrowUp } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BaseModeProps } from '../types'
import useConversationStore from '@/stores/useConversationStore'

export default function TextMode({ onSendText, onOpenChangeMode }: BaseModeProps) {
  const [value, setValue] = useState('')
  // This state is used to provide better user experience for non-English IMEs such as Japanese
  const [isComposing, setIsComposing] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const { composerPrefillText, composerPrefillToken, clearComposerPrefill } = useConversationStore()

  useEffect(() => {
    if (!composerPrefillToken || !composerPrefillText) return
    setValue(composerPrefillText)
    clearComposerPrefill()
    requestAnimationFrame(() => {
      textareaRef.current?.focus()
    })
  }, [composerPrefillText, composerPrefillToken, clearComposerPrefill])

  // Auto-grow up to a viewport-based max height
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const viewportMax = Math.max(Math.min(window.innerHeight * 0.25, 200), 80) // ~5–10 lines
    el.style.maxHeight = `${viewportMax}px`
    el.style.height = `${Math.min(el.scrollHeight, viewportMax)}px`
  }, [value])

  const canSend = value.trim().length > 0

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      const message = value.trim()
      if (!message) return
      setValue('')
      await onSendText(message)
    },
    [value, onSendText]
  )

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
        e.preventDefault()
        if (canSend) handleSubmit(e as unknown as React.FormEvent)
      }
      // Shift+Enter naturally inserts a newline; no extra handling needed
    },
    [canSend, isComposing, handleSubmit]
  )

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative w-full overflow-hidden rounded-3xl bg-white px-2 pb-12 shadow-sm ring-1 ring-gray-200 @[480px]:px-3 dark:bg-[#303030] dark:ring-gray-700">
        {/* Text input on top */}
        <div className="relative z-10">
          <textarea
            ref={textareaRef}
            dir="auto"
            aria-label="Message input"
            placeholder="Type a message"
            className="mb-3 w-full bg-transparent px-2 pt-4 text-gray-900 focus:outline-none @[480px]:px-3 dark:text-white"
            style={{ resize: 'none' }}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
          />
        </div>

        {/* Bottom action bar */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-2 @[480px]:p-2">
          <button
            type="button"
            onClick={onOpenChangeMode}
            className="h-10 rounded-full border border-gray-300 px-3.5 text-sm text-gray-900 hover:bg-gray-50 dark:border-gray-700 dark:text-white dark:hover:bg-gray-800"
          >
            Change
          </button>

          <button
            type="submit"
            aria-label="Send"
            disabled={!canSend}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-opacity ${
              canSend ? 'bg-slate-800 text-white' : 'cursor-not-allowed bg-slate-800/60 text-white/70 opacity-50'
            }`}
          >
            <ArrowUp />
          </button>
        </div>
      </div>
    </form>
  )
}
