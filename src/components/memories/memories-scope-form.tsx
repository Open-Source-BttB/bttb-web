'use client'

import { MemoryLevel } from '@/lib/api/memory-types'
import clsx from 'clsx'
import { AlertCircle, Loader2, RefreshCcw } from 'lucide-react'
import { Dispatch, FormEvent, SetStateAction } from 'react'

export interface ScopeFormState {
  level: MemoryLevel
  agentId: string
  conversationId: string
}

interface MemoriesScopeFormProps {
  scopeForm: ScopeFormState
  onScopeChange: Dispatch<SetStateAction<ScopeFormState>>
  onApplyScope: (event?: FormEvent) => void
  isRefreshing: boolean
  scopeSummary: string
  error?: string | null
}

export default function MemoriesScopeForm({
  scopeForm,
  onScopeChange,
  onApplyScope,
  isRefreshing,
  scopeSummary,
  error,
}: MemoriesScopeFormProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-1 flex-col gap-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Scope</label>
          <div className="flex flex-wrap gap-2">
            <select
              value={scopeForm.level}
              onChange={(event) =>
                onScopeChange((prev) => ({
                  ...prev,
                  level: event.target.value as MemoryLevel,
                }))
              }
              className="w-full max-w-[140px] rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/30"
            >
              <option value="user">User</option>
              <option value="agent">Agent</option>
              <option value="conversation">Conversation</option>
            </select>
            <input
              type="text"
              placeholder="Agent id"
              value={scopeForm.agentId}
              onChange={(event) =>
                onScopeChange((prev) => ({
                  ...prev,
                  agentId: event.target.value,
                }))
              }
              disabled={scopeForm.level !== 'agent'}
              className={clsx(
                'w-full max-w-[200px] rounded-md border px-3 py-2 text-sm shadow-sm transition outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/30',
                scopeForm.level === 'agent'
                  ? 'border-gray-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                  : 'cursor-not-allowed border-dashed border-gray-200 bg-gray-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-500'
              )}
            />
            <input
              type="text"
              placeholder="Conversation id"
              value={scopeForm.conversationId}
              onChange={(event) =>
                onScopeChange((prev) => ({
                  ...prev,
                  conversationId: event.target.value,
                }))
              }
              disabled={scopeForm.level !== 'conversation'}
              className={clsx(
                'w-full max-w-[220px] rounded-md border px-3 py-2 text-sm shadow-sm transition outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/30',
                scopeForm.level === 'conversation'
                  ? 'border-gray-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                  : 'cursor-not-allowed border-dashed border-gray-200 bg-gray-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-500'
              )}
            />
          </div>
        </div>

        <button
          onClick={onApplyScope}
          className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          disabled={isRefreshing}
        >
          {isRefreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
          Apply scope
        </button>
      </div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Current scope: {scopeSummary}</p>
      {error ? (
        <div className="mt-3 inline-flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      ) : null}
    </div>
  )
}
