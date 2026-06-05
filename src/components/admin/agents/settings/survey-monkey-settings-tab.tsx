'use client'

import { useAgentSurveyForm } from '@/components/integrations/survey-monkey'
import { SettingsSectionLayout } from './settings-section-layout'

interface Props {
  agentId: string
  onClose: () => void
  readOnly?: boolean
  usePublicApi?: boolean
}

export function SurveyMonkeySettingsTab({
  agentId,
  onClose,
  readOnly = false,
  usePublicApi = false,
}: Props) {
  const {
    content,
    hasChanges,
    saving,
    justSaved,
    hasAssociation,
    handleSave,
    handleRemove,
  } = useAgentSurveyForm(agentId, { readOnly, usePublicApi })

  const footer = readOnly ? null : (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {hasAssociation && (
        <button
          type="button"
          onClick={() => void handleRemove()}
          disabled={saving}
          className="rounded-md border border-red-200 px-4 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-900/30"
        >
          {saving ? '…' : 'Remove association'}
        </button>
      )}
      {justSaved ? (
        <span className="text-sm font-medium text-green-600 dark:text-green-400">Saved</span>
      ) : (
        <button
          type="button"
          disabled={saving || !hasChanges}
          onClick={() => void handleSave()}
          className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      )}
    </div>
  )

  return <SettingsSectionLayout footer={footer}>{content}</SettingsSectionLayout>
}
