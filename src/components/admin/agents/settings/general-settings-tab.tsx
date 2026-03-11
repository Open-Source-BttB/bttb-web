'use client'

import { Agent, AGENT_INTRO_EMPTY_PLACEHOLDER } from '@/components/chat/types'
import { AgentAPI } from '@/lib/api/agent.api'
import clsx from 'clsx'
import { useId, useMemo, useState } from 'react'
import { SettingsSectionLayout } from './settings-section-layout'
import type { AgentTypeValue } from './types'

interface Props {
  agent?: Agent
  isNew: boolean
  onClose: () => void
  onSaved?: (agent: Agent) => void
  readOnly?: boolean
}

function getAgentType(agent?: Agent): AgentTypeValue {
  if (agent?.is_marketplace) return 'marketplace'
  if (agent?.is_stock) return 'stock'
  return 'personal'
}

export function GeneralSettingsTab({ agent, isNew, onClose, onSaved, readOnly = false }: Props) {
  const scopeId = useId()
  const visibilityName = `agent-visibility-${scopeId}`
  const agentTypeName = `agent-type-${scopeId}`
  const [name, setName] = useState(agent?.name || '')
  const [description, setDescription] = useState(agent?.description || '')
  const [intro, setIntro] = useState(agent?.intro ?? '')
  const [isPublic, setIsPublic] = useState<boolean>(agent?.is_public ?? false)
  const [agentType, setAgentType] = useState<AgentTypeValue>(() => getAgentType(agent))
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [baseline, setBaseline] = useState(() => ({
    name: agent?.name || '',
    description: agent?.description || '',
    intro: agent?.intro ?? '',
    isPublic: agent?.is_public ?? false,
    agentType: getAgentType(agent),
  }))

  const hasChanges = useMemo(
    () =>
      name !== baseline.name ||
      description !== baseline.description ||
      intro !== baseline.intro ||
      isPublic !== baseline.isPublic ||
      agentType !== baseline.agentType,
    [name, description, intro, isPublic, agentType, baseline]
  )

  const typeFlags = useMemo(
    () => ({
      is_stock: agentType === 'stock',
      is_marketplace: agentType === 'marketplace',
    }),
    [agentType]
  )

  async function handleSave() {
    if (isNew) return
    setSaving(true)
    try {
      const payload = {
        name,
        description,
        intro: intro ?? '',
        is_public: isPublic,
        is_stock: typeFlags.is_stock,
        is_marketplace: typeFlags.is_marketplace,
      }
      const saved = await AgentAPI.updateAgent(agent!.id, payload)
      setBaseline({ name, description, intro, isPublic, agentType })
      setJustSaved(true)
      onSaved?.(saved)
    } finally {
      setSaving(false)
    }
  }

  async function handleCreate() {
    setSaving(true)
    try {
      const payload = { name, description, intro: intro || undefined, is_public: isPublic, ...typeFlags }
      const saved = await AgentAPI.create(payload)
      onSaved?.(saved)
    } finally {
      setSaving(false)
    }
  }

  const footer = readOnly ? null : (
    <div className="flex items-center justify-end gap-2">
      {isNew ? (
        <button
          disabled={!name.trim() || saving}
          onClick={handleCreate}
          className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          {saving ? 'Creating…' : 'Create agent'}
        </button>
      ) : justSaved ? (
        <span className="text-sm font-medium text-green-600 dark:text-green-400">Saved</span>
      ) : (
        <button
          disabled={saving || !hasChanges || !name.trim()}
          onClick={handleSave}
          className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      )}
    </div>
  )

  return (
    <SettingsSectionLayout footer={footer}>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Name</label>
          <input
            value={name}
            readOnly={readOnly}
            onChange={(e) => {
              if (!readOnly) {
                setName(e.target.value)
                setJustSaved(false)
              }
            }}
            className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-slate-900 ring-0 outline-none focus:border-indigo-600 disabled:bg-slate-50 disabled:opacity-90 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-800"
            placeholder="Agent name"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
          <textarea
            rows={3}
            value={description}
            readOnly={readOnly}
            onChange={(e) => {
              if (!readOnly) {
                setDescription(e.target.value)
                setJustSaved(false)
              }
            }}
            className="w-full resize-y rounded-md border border-gray-200 bg-white px-3 py-2 text-slate-900 ring-0 outline-none focus:border-indigo-600 disabled:bg-slate-50 disabled:opacity-90 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-800"
            placeholder="Short description for this agent"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Intro, greeting message that will be displayed in the chat
          </label>
          <textarea
            rows={3}
            value={intro}
            readOnly={readOnly}
            onChange={(e) => {
              if (!readOnly) {
                setIntro(e.target.value)
                setJustSaved(false)
              }
            }}
            className="w-full resize-y rounded-md border border-gray-200 bg-white px-3 py-2 text-slate-900 ring-0 outline-none focus:border-indigo-600 disabled:bg-slate-50 disabled:opacity-90 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-800"
            placeholder={AGENT_INTRO_EMPTY_PLACEHOLDER}
          />
        </div>

        {!isNew && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div
              key="visibility-group"
              className="space-y-2 rounded-lg border border-gray-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800"
            >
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
                      'flex items-start gap-3 rounded-md border px-3 py-2 transition',
                      !readOnly && 'cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-slate-800',
                      isPublic === opt.value
                        ? 'border-indigo-600 bg-indigo-50 dark:border-indigo-400 dark:bg-slate-900'
                        : 'border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                    )}
                  >
                    <input
                      type="radio"
                      name={visibilityName}
                      value={String(opt.value)}
                      checked={isPublic === opt.value}
                      disabled={readOnly}
                      onChange={() => {
                        if (!readOnly) {
                          setIsPublic(opt.value)
                          setJustSaved(false)
                        }
                      }}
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
            <div
              key="agent-type-group"
              className="space-y-2 rounded-lg border border-gray-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800"
            >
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
                      'flex items-start gap-3 rounded-md border px-3 py-2 transition',
                      !readOnly && 'cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-slate-800',
                      agentType === opt.key
                        ? 'border-indigo-600 bg-indigo-50 dark:border-indigo-400 dark:bg-slate-900'
                        : 'border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                    )}
                  >
                    <input
                      type="radio"
                      name={agentTypeName}
                      value={opt.key}
                      checked={agentType === opt.key}
                      disabled={readOnly}
                      onChange={() => {
                        if (!readOnly) {
                          setAgentType(opt.key)
                          setJustSaved(false)
                        }
                      }}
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
        )}
      </div>
    </SettingsSectionLayout>
  )
}
