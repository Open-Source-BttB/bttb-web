'use client'

import type { EmailItem } from '@/lib/api/email-types'
import { EmailAPI, getEmailApiErrorMessage } from '@/lib/api/email.api'
import { Copy, X } from 'lucide-react'
import { useEffect, useState } from 'react'

interface DuplicateEmailDialogProps {
	source: EmailItem | null
	onClose: () => void
	onSuccess: (created: EmailItem) => void
}

export function DuplicateEmailDialog({
	source,
	onClose,
	onSuccess,
}: DuplicateEmailDialogProps) {
	const [name, setName] = useState('')
	const [duplicating, setDuplicating] = useState(false)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		if (source) {
			setName(`Copy of ${source.name}`)
			setError(null)
		}
	}, [source])

	function handleClose() {
		if (duplicating) return
		onClose()
	}

	async function handleDuplicate() {
		const trimmed = name.trim()
		if (!source || !trimmed) return

		setDuplicating(true)
		setError(null)

		try {
			const created = await EmailAPI.duplicate(source.id, { name: trimmed })
			onSuccess(created)
			onClose()
		} catch (e) {
			console.error(e)
			setError(getEmailApiErrorMessage(e, 'Failed to duplicate email.'))
		} finally {
			setDuplicating(false)
		}
	}

	if (!source) return null

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center">
			<div
				className="absolute inset-0 bg-black/50 backdrop-blur-sm"
				onClick={handleClose}
			/>
			<div
				role="dialog"
				aria-modal="true"
				aria-labelledby="duplicate-email-title"
				className="relative mx-4 w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-slate-900"
			>
				<form
					className="flex flex-col gap-4"
					onSubmit={(event) => {
						event.preventDefault()
						void handleDuplicate()
					}}
				>
					<div className="flex items-start gap-3">
						<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/20">
							<Copy className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
						</div>
						<div className="flex flex-1 items-start justify-between gap-3">
							<h3
								id="duplicate-email-title"
								className="text-lg font-semibold text-slate-900 dark:text-white"
							>
								Duplicate email
							</h3>
							<button
								type="button"
								onClick={handleClose}
								disabled={duplicating}
								className="shrink-0 p-1 text-slate-400 transition-colors hover:text-slate-600 disabled:opacity-50 dark:hover:text-slate-300"
								aria-label="Close dialog"
							>
								<X className="h-5 w-5" />
							</button>
						</div>
					</div>

					<div>
						<p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
							Choose a name for the copied email.
						</p>
						<label
							htmlFor="duplicate-email-name"
							className="block text-sm font-medium text-slate-900 dark:text-slate-100"
						>
							Name <span className="text-red-500">*</span>
						</label>
						<input
							id="duplicate-email-name"
							value={name}
							onChange={(event) => setName(event.target.value)}
							autoComplete="off"
							autoFocus
							disabled={duplicating}
							className="mt-1.5 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
						/>
						{error && (
							<div
								role="alert"
								className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400"
							>
								{error}
							</div>
						)}
					</div>

					<div className="flex justify-end gap-3">
						<button
							type="button"
							onClick={handleClose}
							disabled={duplicating}
							className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-60 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={duplicating || !name.trim()}
							className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
						>
							{duplicating ? 'Copying…' : 'Duplicate'}
						</button>
					</div>
				</form>
			</div>
		</div>
	)
}
