'use client'

import type {
  EmailBlock,
  EmailItem,
  EmailItemPayload,
  EmailRecipients as EmailRecipientsType,
  EmailSchedule,
} from '@/lib/api/email-types'
import { EyeIcon, PencilSquareIcon } from '@heroicons/react/24/outline'
import clsx from 'clsx'
import { useState } from 'react'
import { EmailBodyBuilder } from './email-body-builder'
import { EmailRecipients } from './email-recipients'
import { EmailScheduleSection } from './email-schedule'

interface EmailEditorProps {
  draft: EmailItemPayload
  isNew: boolean
  saving: boolean
  existingItem: EmailItem | null
  previewHtml: string | null
  previewLoading: boolean
  onChange: (partial: Partial<EmailItemPayload>) => void
  onBlocksChange: (blocks: EmailBlock[]) => void
  onScheduleChange: (schedule: EmailSchedule) => void
  onSave: () => void
  onDelete?: () => void
  onSendTest?: () => void
  onSendNow?: () => void
  onRequestPreview: () => void
}

export function EmailEditor({
  draft,
  isNew,
  saving,
  existingItem,
  previewHtml,
  previewLoading,
  onChange,
  onBlocksChange,
  onScheduleChange,
  onSave,
  onDelete,
  onSendTest,
  onSendNow,
  onRequestPreview,
}: EmailEditorProps) {
  const [mode, setMode] = useState<'edit' | 'preview'>('edit')

  const isPreview = mode === 'preview'

  function handleRecipientsChange(recipients: EmailRecipientsType) {
    onChange({ recipients })
  }

  function handleSwitchToPreview() {
    setMode('preview')
    onRequestPreview()
  }

  function handleSwitchToEdit() {
    setMode('edit')
  }

  const hasDailyElsewhere = existingItem ? !existingItem.isDailyEmail : true

  const showSendNow = draft.schedule.type === 'none'

  return (
    <div className="flex h-full flex-col">
      {/* Mode toggle header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-3 dark:border-slate-700">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {isNew ? 'New Email' : draft.name || 'Edit Email'}
        </h2>
        <div className="inline-flex rounded-lg border border-gray-200 p-0.5 dark:border-slate-600">
          <button
            type="button"
            onClick={handleSwitchToEdit}
            className={clsx(
              'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              !isPreview
                ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
            )}
          >
            <PencilSquareIcon className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={handleSwitchToPreview}
            disabled={!draft.name.trim()}
            className={clsx(
              'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50',
              isPreview
                ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
            )}
          >
            <EyeIcon className="h-3.5 w-3.5" />
            Preview
          </button>
        </div>
      </div>

      {/* Content area */}
      <div className="min-h-0 flex-1 overflow-hidden">
        {isPreview ? (
          <EmailPreview html={previewHtml} loading={previewLoading} />
        ) : (
          <div className="h-full space-y-6 overflow-y-auto p-6">
            {/* Name & description */}
            <section>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={draft.name}
                    onChange={(e) => onChange({ name: e.target.value })}
                    placeholder="e.g. Welcome Series - Day 1"
                    autoComplete="off"
                    className="mt-1.5 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                    Description <span className="text-xs font-normal text-slate-400">(optional)</span>
                  </label>
                  <textarea
                    value={draft.description ?? ''}
                    onChange={(e) => onChange({ description: e.target.value })}
                    rows={2}
                    placeholder="Brief description of this email"
                    className="mt-1.5 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>
            </section>

            <hr className="border-gray-200 dark:border-slate-700" />

            {/* Recipients */}
            <section>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Recipients</h3>
              <div className="mt-3">
                <EmailRecipients recipients={draft.recipients} onChange={handleRecipientsChange} />
              </div>
            </section>

            <hr className="border-gray-200 dark:border-slate-700" />

            {/* Body builder */}
            <section>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Email Body</h3>
              <div className="mt-3">
                <EmailBodyBuilder blocks={draft.blocks} onChange={onBlocksChange} />
              </div>
            </section>

            <hr className="border-gray-200 dark:border-slate-700" />

            {/* Schedule */}
            <section>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Schedule</h3>
              <div className="mt-3">
                <EmailScheduleSection schedule={draft.schedule} onChange={onScheduleChange} />
              </div>
            </section>

            <hr className="border-gray-200 dark:border-slate-700" />

            {/* Daily toggle */}
            <section>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={draft.isDailyEmail}
                  onChange={(e) => onChange({ isDailyEmail: e.target.checked })}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600"
                />
                <div>
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100">Set as daily email</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Replaces the default daily email sent to all eligible users. Only one email can be set as daily at a
                    time.
                  </p>
                </div>
              </label>
              {draft.isDailyEmail && hasDailyElsewhere && !isNew && (
                <div className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-300">
                  Saving will set this email as the daily email and remove the daily flag from any other email.
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Sticky footer — changes based on mode */}
      <div className="shrink-0 border-t border-gray-200 bg-slate-50 px-6 py-3 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
						{!isPreview && onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="rounded-md px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                Delete
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isPreview ? (
              <>
                {onSendTest && (
                  <button
                    type="button"
                    onClick={onSendTest}
                    disabled={saving}
                    className="rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 disabled:opacity-60 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-300 dark:hover:bg-blue-900/40"
                  >
                    Send Test
                  </button>
                )}
                {onSendNow && showSendNow && (
                  <button
                    type="button"
                    onClick={onSendNow}
                    disabled={saving}
                    className="rounded-md bg-amber-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-amber-700 disabled:opacity-60 dark:bg-amber-500 dark:hover:bg-amber-400"
                  >
                    Send Now
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={onSave}
                disabled={saving || !draft.name.trim()}
                className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                {saving ? 'Saving…' : isNew ? 'Create' : 'Save'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function EmailPreview({ html, loading }: { html: string | null; loading: boolean }) {
  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-12">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Generating preview…</p>
        </div>
      </div>
    )
  }

  if (!html) {
    return (
      <div className="flex h-full items-center justify-center p-12">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          No preview available. Make sure the email has content.
        </p>
      </div>
    )
  }

  return (
    <div className="h-full w-full bg-white dark:bg-slate-900">
      <iframe srcDoc={html} title="Email preview" className="h-full w-full border-0" sandbox="allow-same-origin" />
    </div>
  )
}
