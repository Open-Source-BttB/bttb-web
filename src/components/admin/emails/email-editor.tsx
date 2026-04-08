'use client'

import type {
	EmailBlock,
	EmailItem,
	EmailItemPayload,
	EmailRecipients as EmailRecipientsType,
	EmailSchedule,
} from '@/lib/api/email-types'
import { EmailBodyBuilder } from './email-body-builder'
import { EmailRecipients } from './email-recipients'
import { EmailScheduleSection } from './email-schedule'

interface EmailEditorProps {
	draft: EmailItemPayload
	isNew: boolean
	saving: boolean
	existingItem: EmailItem | null
	onChange: (partial: Partial<EmailItemPayload>) => void
	onBlocksChange: (blocks: EmailBlock[]) => void
	onScheduleChange: (schedule: EmailSchedule) => void
	onSave: () => void
	onDelete?: () => void
	onSendTest?: () => void
	onSendNow?: () => void
	onSetAsDaily?: () => void
}

export function EmailEditor({
	draft,
	isNew,
	saving,
	existingItem,
	onChange,
	onBlocksChange,
	onScheduleChange,
	onSave,
	onDelete,
	onSendTest,
	onSendNow,
	onSetAsDaily,
}: EmailEditorProps) {
	function handleRecipientsChange(recipients: EmailRecipientsType) {
		onChange({ recipients })
	}

	const hasDailyElsewhere = existingItem
		? !existingItem.isDailyEmail
		: true

	return (
		<div className="flex h-full flex-col">
			{/* Scrollable content */}
			<div className="flex-1 space-y-6 overflow-y-auto p-6">
				{/* Name & description */}
				<section>
					<h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
						{isNew ? 'New Email' : 'Edit Email'}
					</h2>
					<div className="mt-4 space-y-3">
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
						<EmailRecipients
							recipients={draft.recipients}
							onChange={handleRecipientsChange}
						/>
					</div>
				</section>

				<hr className="border-gray-200 dark:border-slate-700" />

				{/* Body builder */}
				<section>
					<h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Email Body</h3>
					<div className="mt-3">
						<EmailBodyBuilder
							blocks={draft.blocks}
							onChange={onBlocksChange}
						/>
					</div>
				</section>

				<hr className="border-gray-200 dark:border-slate-700" />

				{/* Schedule */}
				<section>
					<h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Schedule</h3>
					<div className="mt-3">
						<EmailScheduleSection
							schedule={draft.schedule}
							onChange={onScheduleChange}
						/>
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
							<span className="text-sm font-medium text-slate-900 dark:text-slate-100">
								Set as daily email
							</span>
							<p className="text-xs text-slate-500 dark:text-slate-400">
								Replaces the default daily email sent to all eligible users.
								Only one email can be set as daily at a time.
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

			{/* Sticky footer */}
			<div className="shrink-0 border-t border-gray-200 bg-slate-50 px-6 py-3 dark:border-slate-700 dark:bg-slate-800">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						{onDelete && (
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
						{onSendTest && (
							<button
								type="button"
								onClick={onSendTest}
								disabled={saving}
								className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
							>
								Send Test
							</button>
						)}
						{onSendNow && (
							<button
								type="button"
								onClick={onSendNow}
								disabled={saving}
								className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
							>
								Send Now
							</button>
						)}
						{onSetAsDaily && draft.isDailyEmail && (
							<button
								type="button"
								onClick={onSetAsDaily}
								disabled={saving}
								className="rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-700 transition-colors hover:bg-amber-100 disabled:opacity-60 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-300 dark:hover:bg-amber-900/40"
							>
								Set as Daily
							</button>
						)}
						<button
							type="button"
							onClick={onSave}
							disabled={saving || !draft.name.trim()}
							className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
						>
							{saving ? 'Saving…' : isNew ? 'Create' : 'Save'}
						</button>
					</div>
				</div>
			</div>
		</div>
	)
}
