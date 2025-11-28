'use client'

import ModelSettings, { ModelSettingsHandle } from '@/components/ai/ModelSettings'
import { Agent } from '@/components/chat/types'
import { useAuth } from '@/hooks'
import { AgentAPI } from '@/lib/api/agent.api'
import { hasMinRole } from '@/lib/utils/access-control'
import { Dialog, DialogTitle } from '@/ui-kit'
import { useRef, useState } from 'react'

interface Props {
  agent: Agent
  onClose: () => void
}

export default function AgentSettingsModal({ agent, onClose }: Props) {
  const { user } = useAuth()
  const [name, setName] = useState(agent.name)
  const [description, setDescription] = useState(agent.description || '')
  const [saving, setSaving] = useState(false)
  const settingsRef = useRef<ModelSettingsHandle>(null)

  async function handleSave() {
    setSaving(true)
    try {
      // First save model settings (if present)
      await settingsRef.current?.save()
      await AgentAPI.updateAgent(agent.id, { name, description })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={onClose} size="2xl">
      <div className="space-y-4">
        <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-slate-100">Agent settings</DialogTitle>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full resize-y rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        {hasMinRole(user?.role, 'super-admin') ? (
          <ModelSettings
            ref={settingsRef}
            agentId={agent.id}
            aiModelConfig={agent.ai_model_config}
            showActions={false}
          />
        ) : null}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="rounded-md border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:ring-2 focus:ring-slate-400 focus:outline-none dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            disabled={saving}
            onClick={handleSave}
            className="rounded-md bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-800 focus:ring-2 focus:ring-slate-400 focus:outline-none disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white/90"
          >
            Save
          </button>
        </div>
      </div>
    </Dialog>
  )
}
