'use client'

import ModelSettings, { ModelSettingsHandle } from '@/components/ai/ModelSettings'
import { Agent } from '@/components/chat/types'
import { useRef, useState } from 'react'
import { SettingsSectionLayout } from './settings-section-layout'

interface Props {
  agent: Agent
  onClose: () => void
}

export function AiModelSettingsTab({ agent, onClose }: Props) {
  const settingsRef = useRef<ModelSettingsHandle>(null)
  const [hasChanges, setHasChanges] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      const ok = await settingsRef.current?.save()
      if (ok) {
        setJustSaved(true)
        setHasChanges(false)
      }
    } finally {
      setSaving(false)
    }
  }

  function handleContentInteraction() {
    setHasChanges(true)
    setJustSaved(false)
  }

  const footer = (
    <div className="flex items-center justify-end gap-2">
      <button
        onClick={onClose}
        className="rounded-md border border-gray-200 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        Close
      </button>
      {justSaved ? (
        <span className="text-sm font-medium text-green-600 dark:text-green-400">Saved</span>
      ) : (
        <button
          disabled={saving || !hasChanges}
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
      <div onFocusCapture={handleContentInteraction} onClick={handleContentInteraction}>
        <ModelSettings ref={settingsRef} agentId={agent.id} aiModelConfig={agent.ai_model_config} showActions={false} />
      </div>
    </SettingsSectionLayout>
  )
}
