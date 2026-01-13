'use client'

import { MemoryLevel } from '@/lib/api/memory-types'
import { Plus } from 'lucide-react'
import { useState } from 'react'

interface MemoryComposerProps {
  level: MemoryLevel
  agentId?: string | null
  conversationId?: string | null
  onCreate: (content: string) => Promise<void>
  isCreating?: boolean
}

export default function MemoryComposer({
  level,
  agentId,
  conversationId,
  onCreate,
  isCreating = false,
}: MemoryComposerProps) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const scopeLabel =
    level === 'conversation'
      ? `Conversation (${conversationId || 'id required'})`
      : level === 'agent'
        ? `Agent (${agentId || 'id required'})`
        : 'User'

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!value.trim()) {
      setError('Memory text is required')
      return
    }

    setError(null)
    await onCreate(value.trim())
    setValue('')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-gray-200 bg-slate-50 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800"
    >
      <div className="mb-2 text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400">
        Add new memory ({scopeLabel})
      </div>
      {level === 'user' && !agentId && !conversationId ? (
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
          Share something you want the agent to remember about you each time it speaks or has a conversation with you.
        </p>
      ) : null}
      <textarea
        className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/30"
        rows={3}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Write a memory note..."
        disabled={isCreating}
      />
      {error ? <p className="mt-2 text-sm text-red-500 dark:text-red-400">{error}</p> : null}
      <div className="mt-3 flex justify-end">
        <button
          type="submit"
          disabled={isCreating}
          className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          <Plus className="h-4 w-4" />
          Add memory
        </button>
      </div>
    </form>
  )
}
