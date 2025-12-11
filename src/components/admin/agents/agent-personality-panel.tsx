'use client'

import { Agent } from '@/components/chat/types'
import { useAuth } from '@/hooks/use-auth'
import { AgentAPI } from '@/lib/api/agent.api'
import { Check, Clipboard, Loader2 } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'

interface Props {
  agent: Agent
}

export default function AgentPersonalityPanel({ agent }: Props) {
  const [value, setValue] = useState(agent.personality || '')
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const { isOwnerOrHasMinRole } = useAuth()

  const canSave = useMemo(() => value.trim() !== (agent.personality || '').trim(), [value, agent.personality])

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {}
  }, [value])

  const handleSave = useCallback(async () => {
    if (!canSave) return
    setSaving(true)
    try {
      await AgentAPI.updateAgent(agent.id, { personality: value })
    } finally {
      setSaving(false)
    }
  }, [agent.id, value, canSave])

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Agent personality</h1>

      <p className="text-sm text-slate-600 dark:text-slate-300">
        Edit the agent's system prompt or guiding instructions. Use clear, concise language. Changes affect new
        conversations.
      </p>

      <textarea
        value={value}
        readOnly={!isOwnerOrHasMinRole(agent?.creator_id, 'super-admin')}
        onChange={(e) => setValue(e.target.value)}
        rows={14}
        className="w-full resize-y rounded-md border border-slate-300 bg-white p-3 font-mono text-sm text-slate-900 ring-0 outline-none placeholder:text-slate-400 focus:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        placeholder="Write the agent personality/system prompt..."
      />

      <div className="flex items-center justify-between">
        <div className="text-xs text-slate-500 dark:text-slate-400">Tip: keep under 8k chars for best performance.</div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:ring-2 focus:ring-slate-400 focus:outline-none dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copied ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          {isOwnerOrHasMinRole(agent?.creator_id, 'super-admin') && (
            <button
              disabled={!canSave || saving}
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-800 focus:ring-2 focus:ring-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white/90"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save
            </button>
          )}
        </div>
      </div>

      {/* Settings handled by AgentSubnav */}
    </div>
  )
}
