'use client'

import ConfirmDialog from '@/components/ui/confirm-dialog'
import { VibePromptMarkdownPreview } from '@/components/admin/agent-audio/vibe-prompt-markdown-preview'
import { AgentAudioAPI, AgentVibe } from '@/lib/api/agent-audio.api'
import { Dialog, DialogActions, DialogBody, DialogTitle } from '@/ui-kit'
import {
	ChevronDownIcon,
	PencilSquareIcon,
	PlusIcon,
	TrashIcon,
} from '@heroicons/react/16/solid'
import { ArrowPathIcon } from '@heroicons/react/24/outline'
import clsx from 'clsx'
import { useCallback, useEffect, useState } from 'react'

const PREVIEW_CHAR_LIMIT = 140

function truncatePrompt(text: string | null | undefined): string {
	if (!text) return ''
	const stripped = text.replace(/\s+/g, ' ').trim()
	if (stripped.length <= PREVIEW_CHAR_LIMIT) return stripped
	return stripped.slice(0, PREVIEW_CHAR_LIMIT).trimEnd() + '…'
}

function formatDate(iso: string): string {
	try {
		return new Intl.DateTimeFormat('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
		}).format(new Date(iso))
	} catch {
		return iso
	}
}

export function AgentVibesClient() {
	const [vibes, setVibes] = useState<AgentVibe[]>([])
	const [loading, setLoading] = useState(true)
	const [refreshing, setRefreshing] = useState(false)
	const [includeInactive, setIncludeInactive] = useState(true)
	const [error, setError] = useState<string | null>(null)

	const [expandedId, setExpandedId] = useState<string | null>(null)

	const [editorOpen, setEditorOpen] = useState(false)
	const [editingId, setEditingId] = useState<string | null>(null)
	const [name, setName] = useState('')
	const [prompt, setPrompt] = useState('')
	const [isActive, setIsActive] = useState(true)
	const [saving, setSaving] = useState(false)

	const [deleteId, setDeleteId] = useState<string | null>(null)

	const load = useCallback(
		async (opts?: { quiet?: boolean }) => {
			if (!opts?.quiet) setLoading(true)
			else setRefreshing(true)
			setError(null)
			try {
				const list = await AgentAudioAPI.listVibes({
					include_inactive: includeInactive,
				})
				setVibes(Array.isArray(list) ? list : [])
			} catch (e) {
				console.error(e)
				setError('Could not load vibes.')
			} finally {
				setLoading(false)
				setRefreshing(false)
			}
		},
		[includeInactive],
	)

	useEffect(() => {
		void load()
	}, [load])

	function openCreate() {
		setEditingId(null)
		setName('')
		setPrompt('')
		setIsActive(true)
		setEditorOpen(true)
	}

	function openEdit(v: AgentVibe) {
		setEditingId(v.id)
		setName(v.name)
		setPrompt(v.prompt ?? '')
		setIsActive(v.is_active)
		setEditorOpen(true)
	}

	async function handleSaveEditor() {
		const trimmed = name.trim()
		if (!trimmed) return
		setSaving(true)
		try {
			if (editingId) {
				await AgentAudioAPI.patchVibe(editingId, {
					name: trimmed,
					prompt: prompt.trim() || undefined,
					is_active: isActive,
				})
			} else {
				await AgentAudioAPI.createVibe({
					name: trimmed,
					prompt: prompt.trim() || undefined,
					is_active: isActive,
				})
			}
			setEditorOpen(false)
			await load({ quiet: true })
		} catch (e) {
			console.error(e)
			setError('Save failed.')
		} finally {
			setSaving(false)
		}
	}

	async function confirmDelete() {
		if (!deleteId) return
		try {
			await AgentAudioAPI.deleteVibe(deleteId)
			setDeleteId(null)
			await load({ quiet: true })
		} catch (e) {
			console.error(e)
			setError('Delete failed.')
		}
	}

	function toggleExpand(id: string) {
		setExpandedId((prev) => (prev === id ? null : id))
	}

	const sorted = [...vibes].sort((a, b) => {
		const byCreated = b.created_at.localeCompare(a.created_at)
		if (byCreated !== 0) return byCreated
		return a.name.localeCompare(b.name)
	})

	return (
		<div className="mx-auto max-w-4xl px-4 py-8">
			{/* Header */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
						Agent vibes
					</h1>
					<p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
						Reusable speech-style prompts. Assign to agents
						under Voice & vibe in agent settings.
					</p>
				</div>
				<button
					type="button"
					onClick={openCreate}
					className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
				>
					<PlusIcon className="h-4 w-4" />
					New vibe
				</button>
			</div>

			{/* Controls */}
			<div className="mt-5 flex flex-wrap items-center gap-4">
				<label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
					<input
						type="checkbox"
						checked={includeInactive}
						onChange={(e) =>
							setIncludeInactive(e.target.checked)
						}
						className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600"
					/>
					Show inactive
				</label>
				<button
					type="button"
					disabled={refreshing}
					onClick={() => void load({ quiet: true })}
					className="inline-flex items-center gap-1.5 text-sm text-slate-600 transition-colors hover:text-slate-900 disabled:opacity-50 dark:text-slate-400 dark:hover:text-slate-200"
				>
					<ArrowPathIcon
						className={clsx(
							'h-3.5 w-3.5',
							refreshing && 'animate-spin',
						)}
					/>
					Refresh
				</button>
				{error ? (
					<p
						className="text-sm text-red-600 dark:text-red-400"
						role="alert"
					>
						{error}
					</p>
				) : null}
			</div>

			{/* List */}
			<div className="mt-6">
				{loading ? (
					<p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
						Loading…
					</p>
				) : sorted.length === 0 ? (
					<div className="flex flex-col items-center gap-2 py-16 text-center">
						<p className="text-sm text-slate-500 dark:text-slate-400">
							No vibes yet.
						</p>
						<button
							type="button"
							onClick={openCreate}
							className="mt-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
						>
							Create the first one
						</button>
					</div>
				) : (
					<ul className="divide-y divide-gray-200 overflow-hidden rounded-lg border border-gray-200 dark:divide-slate-700 dark:border-slate-700">
						{sorted.map((v) => {
							const isExpanded = expandedId === v.id
							return (
								<li key={v.id}>
									{/* Row */}
									<div className="group flex items-center gap-3 bg-white px-4 py-3 transition-colors hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/60">
										{/* Expand toggle */}
										<button
											type="button"
											onClick={() =>
												toggleExpand(v.id)
											}
											className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
											aria-label={
												isExpanded
													? 'Collapse'
													: 'Expand'
											}
										>
											<ChevronDownIcon
												className={clsx(
													'h-4 w-4 transition-transform duration-200',
													isExpanded &&
														'rotate-180',
												)}
											/>
										</button>

										{/* Name + preview */}
										<button
											type="button"
											onClick={() =>
												toggleExpand(v.id)
											}
											className="min-w-0 flex-1 text-left"
										>
											<div className="flex items-center gap-2">
												<span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
													{v.name}
												</span>
												{!v.is_active ? (
													<span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
														Inactive
													</span>
												) : null}
											</div>
											{!isExpanded && v.prompt ? (
												<p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
													{truncatePrompt(
														v.prompt,
													)}
												</p>
											) : null}
										</button>

										{/* Date */}
										<span className="hidden shrink-0 text-xs text-slate-400 sm:block dark:text-slate-500">
											{formatDate(v.updated_at)}
										</span>

										{/* Actions */}
										<div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
											<button
												type="button"
												onClick={() => openEdit(v)}
												title="Edit"
												className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-300"
											>
												<PencilSquareIcon className="h-3.5 w-3.5" />
											</button>
											<button
												type="button"
												onClick={() =>
													setDeleteId(v.id)
												}
												title="Delete"
												className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400"
											>
												<TrashIcon className="h-3.5 w-3.5" />
											</button>
										</div>
									</div>

									{/* Expanded preview */}
									{isExpanded ? (
										<div className="border-t border-gray-100 bg-slate-50/50 px-4 py-4 pl-14 dark:border-slate-800 dark:bg-slate-800/30">
											{v.prompt ? (
												<div className="max-h-[min(24rem,60vh)] overflow-y-auto rounded-md border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
													<VibePromptMarkdownPreview
														source={v.prompt}
														className="w-full"
													/>
												</div>
											) : (
												<p className="text-sm italic text-slate-500 dark:text-slate-400">
													No prompt text
												</p>
											)}
										</div>
									) : null}
								</li>
							)
						})}
					</ul>
				)}
			</div>

			{/* Edit/Create modal */}
			<Dialog
				open={editorOpen}
				onClose={() => setEditorOpen(false)}
				size="2xl"
			>
				<DialogTitle>
					{editingId ? 'Edit vibe' : 'New vibe'}
				</DialogTitle>
				<DialogBody className="space-y-4">
					<div>
						<label className="block text-sm font-medium text-slate-900 dark:text-slate-100">
							Name
						</label>
						<input
							value={name}
							onChange={(e) => setName(e.target.value)}
							autoComplete="off"
							autoFocus
							className="mt-1.5 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
						/>
					</div>
					<div>
						<label className="block text-sm font-medium text-slate-900 dark:text-slate-100">
							Prompt
						</label>
						<textarea
							value={prompt}
							onChange={(e) => setPrompt(e.target.value)}
							rows={14}
							placeholder="Identity, tone, delivery…"
							spellCheck
							className="mt-1.5 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
						/>
					</div>
					<label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
						<input
							type="checkbox"
							checked={isActive}
							onChange={(e) => setIsActive(e.target.checked)}
							className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600"
						/>
						Active
					</label>
				</DialogBody>
				<DialogActions>
					<button
						type="button"
						onClick={() => setEditorOpen(false)}
						className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
					>
						Cancel
					</button>
					<button
						type="button"
						disabled={saving || !name.trim()}
						onClick={() => void handleSaveEditor()}
						className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
					>
						{saving ? 'Saving…' : 'Save'}
					</button>
				</DialogActions>
			</Dialog>

			{/* Delete confirmation */}
			<ConfirmDialog
				isOpen={deleteId != null}
				onClose={() => setDeleteId(null)}
				onConfirm={() => void confirmDelete()}
				title="Delete vibe"
				description="This cannot be undone. Agents referencing this vibe may need to be updated."
				confirmText="Delete"
				variant="destructive"
			/>
		</div>
	)
}
