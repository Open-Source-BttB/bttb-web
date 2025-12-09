'use client'

import ModelSettings, { ModelSettingsHandle } from '@/components/ai/ModelSettings'
import { Agent } from '@/components/chat/types'
import { useAuth } from '@/hooks'
import { AgentAPI } from '@/lib/api/agent.api'
import { hasMinRole } from '@/lib/utils/access-control'
import { Dialog, DialogTitle } from '@/ui-kit'
import clsx from 'clsx'
import { useMemo, useRef, useState } from 'react'

type AgentTypeValue = 'personal' | 'stock' | 'marketplace'

interface Props {
  agent?: Agent
  onClose: () => void
  onSaved?: (agent: Agent) => void
}

export default function AgentSettingsModal({ agent, onClose, onSaved }: Props) {
  const isNew = !agent?.id
  const { user } = useAuth()
  const [name, setName] = useState(agent?.name || '')
  const [description, setDescription] = useState(agent?.description || '')
  const [saving, setSaving] = useState(false)
  const [isPublic, setIsPublic] = useState<boolean>(agent?.is_public || false)
  const [agentType, setAgentType] = useState<AgentTypeValue>(() => {
    if (agent?.is_marketplace) return 'marketplace'
    if (agent?.is_stock) return 'stock'
    return 'personal'
  })
  const settingsRef = useRef<ModelSettingsHandle>(null)

  const typeFlags = useMemo(
    () => ({
      is_stock: agentType === 'stock',
      is_marketplace: agentType === 'marketplace',
    }),
    [agentType]
  )

  async function handleSave() {
    setSaving(true)
    try {
      if (!isNew) {
        await settingsRef.current?.save()
      }

      const payload = {
        name,
        description,
        is_public: isPublic,
        ...typeFlags,
      }

      const saved = isNew ? await AgentAPI.create(payload) : await AgentAPI.updateAgent(agent!.id, payload)

      onSaved?.(saved)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  const actionLabel = isNew ? 'Create agent' : 'Save'

  return (
    <Dialog open onClose={onClose} size="2xl">
      <div className="space-y-5">
        <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {isNew ? 'Create agent' : 'Agent settings'}
        </DialogTitle>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-slate-900 ring-0 outline-none focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            placeholder="Agent name"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full resize-y rounded-md border border-gray-200 bg-white px-3 py-2 text-slate-900 ring-0 outline-none focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            placeholder="Short description for this agent"
          />
        </div>

        {!isNew ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-lg border border-gray-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Visibility</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">Choose who can see this agent.</p>
              <div className="mt-3 space-y-2">
                {[
                  { key: 'private', label: 'Private Agent', value: false, description: 'Visible only to you.' },
                  { key: 'public', label: 'Public Agent', value: true, description: 'Visible to everyone.' },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className={clsx(
                      'flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2 transition',
                      isPublic === opt.value
                        ? 'border-indigo-600 bg-indigo-50 dark:border-indigo-400 dark:bg-slate-900'
                        : 'border-gray-200 bg-white hover:border-indigo-500 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900'
                    )}
                  >
                    <input
                      type="radio"
                      name="agent-visibility"
                      checked={isPublic === opt.value}
                      onChange={() => setIsPublic(opt.value)}
                      className="mt-1 h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600"
                    />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{opt.label}</span>
                      <span className="text-xs text-slate-600 dark:text-slate-300">{opt.description}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-gray-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Agent type</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">How this agent is categorized.</p>
              <div className="mt-3 space-y-2">
                {(
                  [
                    { key: 'personal', label: 'My Agent', description: 'Private to you unless made public.' },
                    { key: 'stock', label: 'Stock Agent', description: 'Curated, platform-provided agent.' },
                    { key: 'marketplace', label: 'Marketplace Agent', description: 'Community-shared agent.' },
                  ] as { key: AgentTypeValue; label: string; description: string }[]
                ).map((opt) => (
                  <label
                    key={opt.key}
                    className={clsx(
                      'flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2 transition',
                      agentType === opt.key
                        ? 'border-indigo-600 bg-indigo-50 dark:border-indigo-400 dark:bg-slate-900'
                        : 'border-gray-200 bg-white hover:border-indigo-500 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900'
                    )}
                  >
                    <input
                      type="radio"
                      name="agent-type"
                      checked={agentType === opt.key}
                      onChange={() => setAgentType(opt.key)}
                      className="mt-1 h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600"
                    />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{opt.label}</span>
                      <span className="text-xs text-slate-600 dark:text-slate-300">{opt.description}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {!isNew && hasMinRole(user?.role, 'super-admin') ? (
          <ModelSettings
            ref={settingsRef}
            agentId={agent?.id}
            aiModelConfig={agent!.ai_model_config}
            showActions={false}
          />
        ) : null}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="rounded-md border border-gray-200 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            disabled={saving || !name.trim()}
            onClick={handleSave}
            className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
