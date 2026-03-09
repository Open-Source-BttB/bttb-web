'use client'

import { Text } from '@/ui-kit'
import { ArrowPathIcon } from '@heroicons/react/24/solid'

interface Props {
  /** Message shown below the spinner. Default: "Loading…" */
  message?: string
}

/**
 * Shared loading feedback for right-panel sections (Survey Monkey, AI Model, etc.).
 * Use when a section fetches data on mount so users see consistent spinner + message.
 */
export function PanelSectionLoading({ message = 'Loading…' }: Props) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-12 text-slate-500 dark:text-slate-400"
      aria-busy="true"
      aria-live="polite"
    >
      <ArrowPathIcon className="h-8 w-8 animate-spin" aria-hidden />
      <Text className="text-sm font-medium">{message}</Text>
    </div>
  )
}
