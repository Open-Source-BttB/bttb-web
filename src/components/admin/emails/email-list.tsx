'use client'

import type { EmailItem, EmailStatus } from '@/lib/api/email-types'
import { PlusIcon } from '@heroicons/react/16/solid'
import clsx from 'clsx'

interface EmailListProps {
	items: EmailItem[]
	selectedId: string | null
	loading: boolean
	onSelect: (id: string) => void
	onCreate: () => void
	showHeader?: boolean
}

const STATUS_STYLES: Record<EmailStatus, { label: string; className: string }> = {
	draft: {
		label: 'Draft',
		className: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
	},
	scheduled: {
		label: 'Scheduled',
		className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
	},
	sent: {
		label: 'Sent',
		className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
	},
	active: {
		label: 'Active',
		className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
	},
}

function formatDate(iso: string): string {
	try {
		return new Intl.DateTimeFormat('en-US', {
			month: 'short',
			day: 'numeric',
		}).format(new Date(iso))
	} catch {
		return iso
	}
}

export function EmailList({
	items,
	selectedId,
	loading,
	onSelect,
	onCreate,
	showHeader = true,
}: EmailListProps) {
	const sorted = [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

	return (
		<div className="flex h-full flex-col">
			{/* Header */}
			{showHeader && (
				<div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-slate-700">
					<span className="text-sm font-medium text-slate-900 dark:text-slate-100">
						Emails ({items.length})
					</span>
					<button
						type="button"
						onClick={onCreate}
						className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
					>
						<PlusIcon className="h-3.5 w-3.5" />
						New
					</button>
				</div>
			)}

			{/* List */}
			<div className="flex-1 overflow-y-auto">
				{loading ? (
					<p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">Loading…</p>
				) : sorted.length === 0 ? (
					<div className="flex flex-col items-center gap-2 px-4 py-16 text-center">
						<p className="text-sm text-slate-500 dark:text-slate-400">No emails yet.</p>
						<button
							type="button"
							onClick={onCreate}
							className="text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
						>
							Create the first one
						</button>
					</div>
				) : (
					<ul>
						{selectedId === '__new__' && (
							<li className="border-b border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-slate-700 dark:bg-emerald-900/15">
								<span className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
									New email
								</span>
								<p className="mt-0.5 text-xs text-emerald-700 dark:text-emerald-300">Unsaved</p>
							</li>
						)}
						{sorted.map((item) => {
							const isSelected = item.id === selectedId
							const status = STATUS_STYLES[item.status]
							return (
								<li key={item.id}>
									<button
										type="button"
										onClick={() => onSelect(item.id)}
										className={clsx(
											'w-full border-b border-gray-200 px-4 py-3 text-left transition-colors dark:border-slate-700',
											isSelected
												? 'bg-white dark:bg-slate-900'
												: 'hover:bg-white/60 dark:hover:bg-slate-900/40'
										)}
									>
										<div className="flex items-start justify-between gap-2">
											<span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
												{item.name}
											</span>
											<span className="shrink-0 text-[10px] text-slate-400 dark:text-slate-500">
												{formatDate(item.updatedAt)}
											</span>
										</div>
										<div className="mt-1.5 flex items-center gap-2">
											<span
												className={clsx(
													'inline-block rounded-full px-2 py-0.5 text-[10px] font-medium',
													status.className
												)}
											>
												{status.label}
											</span>
											{item.isDailyEmail && (
												<span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
													Daily
												</span>
											)}
											{item.recipients.mode === 'all' && (
												<span className="text-[10px] text-slate-400 dark:text-slate-500">
													All users
												</span>
											)}
										</div>
									</button>
								</li>
							)
						})}
					</ul>
				)}
			</div>
		</div>
	)
}
