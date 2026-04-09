'use client'

import ConfirmDialog from '@/components/ui/confirm-dialog'
import { EmailAPI } from '@/lib/api/email.api'
import type { EmailBlock, EmailItem, EmailItemPayload, EmailSchedule } from '@/lib/api/email-types'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { EmailEditor } from './email-editor'
import { EmailList } from './email-list'

function createEmptyPayload(): EmailItemPayload {
	return {
		name: '',
		description: '',
		recipients: { mode: 'manual', emails: [] },
		blocks: [],
		schedule: { type: 'none' },
		isDailyEmail: false,
	}
}

export function EmailsManagementClient() {
	const [items, setItems] = useState<EmailItem[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	const [selectedId, setSelectedId] = useState<string | null>(null)
	const [isCreating, setIsCreating] = useState(false)
	const [draft, setDraft] = useState<EmailItemPayload>(createEmptyPayload)
	const [saving, setSaving] = useState(false)
	const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

	const [previewHtml, setPreviewHtml] = useState<string | null>(null)
	const [previewLoading, setPreviewLoading] = useState(false)

	const selectedItem = items.find((i) => i.id === selectedId) ?? null

	const load = useCallback(async () => {
		setLoading(true)
		setError(null)
		try {
			const list = await EmailAPI.list()
			setItems(list)
		} catch (e) {
			console.error(e)
			setError('Failed to load emails.')
		} finally {
			setLoading(false)
		}
	}, [])

	useEffect(() => {
		void load()
	}, [load])

	function handleSelect(id: string) {
		setIsCreating(false)
		setSelectedId(id)
		setPreviewHtml(null)
		const item = items.find((i) => i.id === id)
		if (item) {
			setDraft({
				name: item.name,
				description: item.description ?? '',
				recipients: { ...item.recipients, emails: [...item.recipients.emails] },
				blocks: item.blocks.map((b) => ({ ...b })),
				schedule: {
					...item.schedule,
					scheduledTime: item.schedule.scheduledTime,
					scheduledTimezone: item.schedule.scheduledTimezone,
					recurringDays: item.schedule.recurringDays ? [...item.schedule.recurringDays] : undefined,
					recurringTime: item.schedule.recurringTime,
					recurringTimezone: item.schedule.recurringTimezone,
				},
				isDailyEmail: item.isDailyEmail,
			})
		}
	}

	function handleCreate() {
		setIsCreating(true)
		setSelectedId(null)
		setPreviewHtml(null)
		setDraft(createEmptyPayload())
	}

	function handleDraftChange(partial: Partial<EmailItemPayload>) {
		setDraft((prev) => ({ ...prev, ...partial }))
	}

	function handleBlocksChange(blocks: EmailBlock[]) {
		setDraft((prev) => ({ ...prev, blocks }))
	}

	function handleScheduleChange(schedule: EmailSchedule) {
		setDraft((prev) => ({ ...prev, schedule }))
	}

	async function handleSave() {
		if (!draft.name.trim()) return
		setSaving(true)
		setError(null)
		try {
			if (isCreating) {
				const created = await EmailAPI.create(draft)
				setItems((prev) => [created, ...prev])
				setSelectedId(created.id)
				setIsCreating(false)
			} else if (selectedId) {
				const updated = await EmailAPI.update(selectedId, draft)
				if (updated) {
					if (draft.isDailyEmail) {
						const refreshed = await EmailAPI.list()
						setItems(refreshed)
					} else {
						setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
					}
				}
			}
		} catch (e) {
			console.error(e)
			setError('Save failed.')
		} finally {
			setSaving(false)
		}
	}

	async function handleDelete() {
		if (!deleteTarget) return
		try {
			await EmailAPI.delete(deleteTarget)
			setItems((prev) => prev.filter((i) => i.id !== deleteTarget))
			if (selectedId === deleteTarget) {
				setSelectedId(null)
				setIsCreating(false)
			}
			setDeleteTarget(null)
		} catch (e) {
			console.error(e)
			setError('Delete failed.')
		}
	}

	async function handleSendTest() {
		if (!selectedId) return
		setSaving(true)
		try {
			await EmailAPI.sendTest(selectedId)
		} catch (e) {
			console.error(e)
			setError('Send test failed.')
		} finally {
			setSaving(false)
		}
	}

	async function handleSendNow() {
		if (!selectedId) return
		setSaving(true)
		try {
			const updated = await EmailAPI.sendNow(selectedId)
			if (updated) {
				setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
			}
		} catch (e) {
			console.error(e)
			setError('Send failed.')
		} finally {
			setSaving(false)
		}
	}

	async function handleRequestPreview() {
		setPreviewLoading(true)
		setPreviewHtml(null)
		try {
			const html = await EmailAPI.preview(draft)
			setPreviewHtml(html)
		} catch (e) {
			console.error(e)
			setError('Failed to generate preview.')
		} finally {
			setPreviewLoading(false)
		}
	}

	const isEditing = isCreating || selectedId !== null

	return (
		<div className="mx-auto h-[calc(100vh-4rem)] max-w-7xl px-4 py-6">
			{/* Header */}
			<div className="mb-6 flex items-center gap-4">
				<Link
					href="/admin"
					className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
				>
					<ArrowLeftIcon className="h-4 w-4" />
				</Link>
				<div>
					<h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Emails Management</h1>
					<p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
						Create, edit and schedule email campaigns
					</p>
				</div>
			</div>

			{error && (
				<div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
					{error}
					<button
						type="button"
						onClick={() => setError(null)}
						className="ml-2 font-medium underline"
					>
						Dismiss
					</button>
				</div>
			)}

			{/* Split view */}
			<div className="flex h-[calc(100%-5rem)] gap-4">
				{/* Left panel */}
				<div className="w-80 shrink-0 overflow-y-auto rounded-lg border border-gray-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
					<EmailList
						items={items}
						selectedId={isCreating ? '__new__' : selectedId}
						loading={loading}
						onSelect={handleSelect}
						onCreate={handleCreate}
					/>
				</div>

				{/* Right panel */}
				<div className="flex-1 overflow-y-auto rounded-lg border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900">
					{isEditing ? (
						<EmailEditor
							draft={draft}
							isNew={isCreating}
							saving={saving}
							existingItem={selectedItem}
							previewHtml={previewHtml}
							previewLoading={previewLoading}
							onChange={handleDraftChange}
							onBlocksChange={handleBlocksChange}
							onScheduleChange={handleScheduleChange}
							onSave={() => void handleSave()}
							onDelete={selectedId ? () => setDeleteTarget(selectedId) : undefined}
							onSendTest={selectedId ? () => void handleSendTest() : undefined}
							onSendNow={selectedId ? () => void handleSendNow() : undefined}
							onRequestPreview={() => void handleRequestPreview()}
						/>
					) : (
						<div className="flex h-full items-center justify-center text-sm text-slate-500 dark:text-slate-400">
							Select an email or create a new one
						</div>
					)}
				</div>
			</div>

			<ConfirmDialog
				isOpen={deleteTarget != null}
				onClose={() => setDeleteTarget(null)}
				onConfirm={() => void handleDelete()}
				title="Delete email"
				description="This email item will be permanently deleted. This action cannot be undone."
				confirmText="Delete"
				variant="destructive"
			/>
		</div>
	)
}
