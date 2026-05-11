'use client'

import type { PredefinedBlock } from '@/lib/api/email-types'
import { PREDEFINED_BLOCK_TEMPLATES } from '@/lib/api/email-types'
import { Checkbox, CheckboxField, Description, Field, Label, Textarea } from '@/ui-kit'
import { SparklesIcon } from '@heroicons/react/16/solid'

interface PredefinedBlockDisplayProps {
  block: PredefinedBlock
  onChange?: (block: PredefinedBlock) => void
}

const UNIMPLEMENTED_TEMPLATE_KEYS = new Set(['recommended-content', 'daily-inspiration', 'workout-reminder'])

export function PredefinedBlockDisplay({ block, onChange }: PredefinedBlockDisplayProps) {
  const template = PREDEFINED_BLOCK_TEMPLATES.find((t) => t.templateKey === block.templateKey)
  const isUnimplemented = UNIMPLEMENTED_TEMPLATE_KEYS.has(block.templateKey)
  const isAi = template?.usesAi ?? false
  const canEdit = Boolean(isAi && !isUnimplemented)

  return (
    <div className="rounded-md border border-indigo-200 bg-indigo-50 px-3 py-2.5 dark:border-indigo-800/50 dark:bg-indigo-900/20">
      <div className="flex items-start gap-3">
        <SparklesIcon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-indigo-900 dark:text-indigo-200">
            {template?.label ?? block.templateKey}
          </p>
          <p className="mt-0.5 text-xs text-indigo-600 dark:text-indigo-400">
            {template?.description ?? 'Personalized per user at send time'}
          </p>
          {isUnimplemented && (
            <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-300">Not implemented yet.</p>
          )}
        </div>
      </div>

      {canEdit && onChange && (
        <div className="mt-3 space-y-3 border-t border-indigo-200/70 pt-3 dark:border-indigo-800/50">
          <Field>
            <Label className="text-indigo-900 dark:text-indigo-200">AI system prompt (optional)</Label>
            <Textarea
              value={block.aiSystemPrompt ?? ''}
              onChange={(e) => onChange({ ...block, aiSystemPrompt: e.target.value })}
              rows={4}
              placeholder="e.g. Write in a warm, concise tone. Avoid emojis. Keep it under 2 sentences."
            />
            <Description>Overrides the system prompt for this block instance only.</Description>
          </Field>

          <CheckboxField>
            <Checkbox
              checked={block.aiUseMemories ?? false}
              onChange={(checked: boolean) => onChange({ ...block, aiUseMemories: checked })}
              color="indigo"
            />
            <Label className="text-indigo-900 dark:text-indigo-200">Use user memories</Label>
            <Description>
              When enabled, the AI will also consider the recipient's memories as context for its response.
            </Description>
          </CheckboxField>
        </div>
      )}
    </div>
  )
}
