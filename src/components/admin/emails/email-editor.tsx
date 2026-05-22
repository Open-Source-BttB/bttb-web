'use client'

import type {
  EmailBlock,
  EmailItem,
  EmailItemPayload,
  EmailRecipients as EmailRecipientsType,
  EmailSchedule,
} from '@/lib/api/email-types'
import { Button, Checkbox, CheckboxField, Description, Field, Input, Label, Textarea } from '@/ui-kit'
import {
  ArrowLeftIcon,
  ArrowTopRightOnSquareIcon,
  ChartBarSquareIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  EyeIcon,
  PencilSquareIcon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'
import { useState } from 'react'
import { emailReportHref } from '@/components/admin/reports/email-reports-page'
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
  onBack?: () => void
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
  onBack,
}: EmailEditorProps) {
  const [mode, setMode] = useState<'edit' | 'preview'>('edit')
  const [expandedSections, setExpandedSections] = useState({
    name: true,
    recipients: true,
    body: true,
    schedule: true,
    daily: true,
  })

  const isPreview = mode === 'preview'
  const canOpenReport = !isNew && existingItem?.id != null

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
  const canSave = Boolean(draft.name.trim() && draft.subject.trim())

  function toggleSection(key: keyof typeof expandedSections) {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="flex h-full flex-col">
      {/* Mode toggle header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-3 dark:border-slate-700">
        <div className="flex min-w-0 items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 md:hidden dark:hover:bg-slate-800 dark:hover:text-slate-300"
              aria-label="Back to emails list"
              title="Back"
            >
              <ArrowLeftIcon className="h-4 w-4" />
            </button>
          )}
          <h2 className="truncate text-lg font-semibold text-slate-900 dark:text-slate-100">
            {isNew ? 'New Email' : draft.name || 'Edit Email'}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {canOpenReport && (
            <Button
              plain
              href={emailReportHref(existingItem.id)}
              target="_blank"
              rel="noopener noreferrer"
              className="gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              title="Open email report in a new tab (Today filter)"
            >
              <ChartBarSquareIcon className="h-3.5 w-3.5" data-slot="icon" aria-hidden />
              See Report
              <ArrowTopRightOnSquareIcon
                className="h-3.5 w-3.5"
                data-slot="icon"
                aria-hidden
              />
            </Button>
          )}
          <div className="inline-flex rounded-lg border border-gray-200 p-0.5 dark:border-slate-600">
            <button
              type="button"
              onClick={handleSwitchToEdit}
              className={clsx(
                'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                mode === 'edit'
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
                mode === 'preview'
                  ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
              )}
            >
              <EyeIcon className="h-3.5 w-3.5" />
              Preview
            </button>
          </div>
        </div>
      </div>

      {/* Content area */}
      <div className="min-h-0 flex-1 overflow-hidden">
        {isPreview ? (
          <EmailPreview html={previewHtml} loading={previewLoading} subject={draft.subject} />
        ) : (
          <div className="h-full space-y-10 overflow-y-auto p-6">
            {/* Name & description */}
            <section aria-label="Name and description" className="space-y-4">
              <button
                type="button"
                onClick={() => toggleSection('name')}
                aria-expanded={expandedSections.name}
                className="-mx-6 flex w-[calc(100%+3rem)] items-center justify-between border-y border-l-4 border-gray-200 border-l-indigo-500 bg-gradient-to-r from-slate-100 to-white px-6 py-2.5 text-left transition-colors hover:from-slate-200 hover:to-white dark:border-slate-700 dark:border-l-indigo-400 dark:from-slate-800 dark:to-slate-900 dark:hover:from-slate-700 dark:hover:to-slate-900"
              >
                <h3 className="text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  Name &amp; description
                </h3>
                {expandedSections.name ? (
                  <ChevronUpIcon className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
                ) : (
                  <ChevronDownIcon className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
                )}
              </button>
              {expandedSections.name && (
                <div className="space-y-3">
                  <Field>
                    <Label>
                      Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      value={draft.name}
                      onChange={(e) => onChange({ name: e.target.value })}
                      placeholder="e.g. Welcome Series - Day 1"
                      autoComplete="off"
                    />
                  </Field>
                  <Field>
                    <Label>Description</Label>
                    <Textarea
                      value={draft.description ?? ''}
                      onChange={(e) => onChange({ description: e.target.value })}
                      rows={2}
                      placeholder="Brief description of this email"
                    />
                  </Field>
                </div>
              )}
            </section>

            {/* Subject & Recipients */}
            <section aria-label="Subject and recipients" className="space-y-4">
              <button
                type="button"
                onClick={() => toggleSection('recipients')}
                aria-expanded={expandedSections.recipients}
                className="-mx-6 flex w-[calc(100%+3rem)] items-center justify-between border-y border-l-4 border-gray-200 border-l-indigo-500 bg-gradient-to-r from-slate-100 to-white px-6 py-2.5 text-left transition-colors hover:from-slate-200 hover:to-white dark:border-slate-700 dark:border-l-indigo-400 dark:from-slate-800 dark:to-slate-900 dark:hover:from-slate-700 dark:hover:to-slate-900"
              >
                <h3 className="text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  Subject &amp; recipients
                </h3>
                {expandedSections.recipients ? (
                  <ChevronUpIcon className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
                ) : (
                  <ChevronDownIcon className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
                )}
              </button>
              {expandedSections.recipients && (
                <div className="mt-3">
                  <div className="mb-4">
                    <Field>
                      <Label>
                        Email subject <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        value={draft.subject}
                        onChange={(e) => onChange({ subject: e.target.value })}
                        placeholder="e.g. Your daily inspiration is here"
                        autoComplete="off"
                      />
                      <Description>This is what recipients see as the email subject.</Description>
                    </Field>
                  </div>
                  <EmailRecipients recipients={draft.recipients} onChange={handleRecipientsChange} />
                </div>
              )}
            </section>

            {/* Body builder */}
            <section aria-label="Email body" className="space-y-4">
              <button
                type="button"
                onClick={() => toggleSection('body')}
                aria-expanded={expandedSections.body}
                className="-mx-6 flex w-[calc(100%+3rem)] items-center justify-between border-y border-l-4 border-gray-200 border-l-indigo-500 bg-gradient-to-r from-slate-100 to-white px-6 py-2.5 text-left transition-colors hover:from-slate-200 hover:to-white dark:border-slate-700 dark:border-l-indigo-400 dark:from-slate-800 dark:to-slate-900 dark:hover:from-slate-700 dark:hover:to-slate-900"
              >
                <h3 className="text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  Email body
                </h3>
                {expandedSections.body ? (
                  <ChevronUpIcon className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
                ) : (
                  <ChevronDownIcon className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
                )}
              </button>
              {expandedSections.body && (
                <div className="mt-3">
                  <EmailBodyBuilder blocks={draft.blocks} onChange={onBlocksChange} />
                </div>
              )}
            </section>

            {/* Schedule */}
            <section aria-label="Schedule" className="space-y-4">
              <button
                type="button"
                onClick={() => toggleSection('schedule')}
                aria-expanded={expandedSections.schedule}
                className="-mx-6 flex w-[calc(100%+3rem)] items-center justify-between border-y border-l-4 border-gray-200 border-l-indigo-500 bg-gradient-to-r from-slate-100 to-white px-6 py-2.5 text-left transition-colors hover:from-slate-200 hover:to-white dark:border-slate-700 dark:border-l-indigo-400 dark:from-slate-800 dark:to-slate-900 dark:hover:from-slate-700 dark:hover:to-slate-900"
              >
                <h3 className="text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  Schedule
                </h3>
                {expandedSections.schedule ? (
                  <ChevronUpIcon className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
                ) : (
                  <ChevronDownIcon className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
                )}
              </button>
              {expandedSections.schedule && (
                <div className="mt-3">
                  <EmailScheduleSection schedule={draft.schedule} onChange={onScheduleChange} />
                </div>
              )}
            </section>

            {/* Daily toggle */}
            <section aria-label="Daily email" className="space-y-4">
              <button
                type="button"
                onClick={() => toggleSection('daily')}
                aria-expanded={expandedSections.daily}
                className="-mx-6 flex w-[calc(100%+3rem)] items-center justify-between border-y border-l-4 border-gray-200 border-l-indigo-500 bg-gradient-to-r from-slate-100 to-white px-6 py-2.5 text-left transition-colors hover:from-slate-200 hover:to-white dark:border-slate-700 dark:border-l-indigo-400 dark:from-slate-800 dark:to-slate-900 dark:hover:from-slate-700 dark:hover:to-slate-900"
              >
                <h3 className="text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  Daily email
                </h3>
                {expandedSections.daily ? (
                  <ChevronUpIcon className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
                ) : (
                  <ChevronDownIcon className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
                )}
              </button>
              {expandedSections.daily && (
                <>
                  <CheckboxField>
                    <Checkbox
                      checked={draft.isDailyEmail}
                      onChange={(checked: boolean) => onChange({ isDailyEmail: checked })}
                      color="indigo"
                    />
                    <Label className="text-slate-900 dark:text-slate-100">Set as daily email</Label>
                    <Description>
                      Replaces the default daily email sent to all eligible users. Only one email can be set as daily at
                      a time.
                    </Description>
                  </CheckboxField>
                  {draft.isDailyEmail && hasDailyElsewhere && !isNew && (
                    <div className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-300">
                      Saving will set this email as the daily email and remove the daily flag from any other email.
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </div>

      <div className="relative z-0 shrink-0 border-t border-gray-200 bg-slate-50 px-6 py-2 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {!isPreview && onDelete && (
              <Button plain onClick={onDelete} className="text-red-600 dark:text-red-400">
                Delete
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isPreview ? (
              <>
                {onSendTest && (
                  <Button color="blue" onClick={onSendTest} disabled={saving}>
                    Send Test
                  </Button>
                )}
                {onSendNow && showSendNow && (
                  <Button color="amber" onClick={onSendNow} disabled={saving}>
                    Send Now
                  </Button>
                )}
              </>
            ) : (
              <Button color="indigo" onClick={onSave} disabled={saving || !canSave}>
                {saving ? 'Saving…' : isNew ? 'Create' : 'Save'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function EmailPreview({ html, loading, subject }: { html: string | null; loading: boolean; subject: string }) {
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
    <div className="flex h-full w-full flex-col bg-white dark:bg-slate-900">
      <div className="shrink-0 border-b border-gray-200 bg-slate-50 px-4 py-2 dark:border-slate-700 dark:bg-slate-800">
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">Subject</p>
        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{subject || '(no subject)'}</p>
      </div>
      <iframe srcDoc={html} title="Email preview" className="h-full w-full border-0" sandbox="allow-same-origin" />
    </div>
  )
}
