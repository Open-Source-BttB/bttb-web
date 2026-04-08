'use client'

import type { EmailRecipients as EmailRecipientsType, RecipientMode } from '@/lib/api/email-types'
import { XMarkIcon } from '@heroicons/react/16/solid'
import clsx from 'clsx'
import { useState } from 'react'

interface EmailRecipientsProps {
	recipients: EmailRecipientsType
	onChange: (recipients: EmailRecipientsType) => void
}

const MODES: { value: RecipientMode; label: string }[] = [
	{ value: 'manual', label: 'Manual' },
	{ value: 'all', label: 'All Users' },
]

function isValidEmail(email: string): boolean {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function EmailRecipients({ recipients, onChange }: EmailRecipientsProps) {
	const [inputValue, setInputValue] = useState('')
	const [inputError, setInputError] = useState<string | null>(null)

	function handleModeChange(mode: RecipientMode) {
		onChange({ ...recipients, mode })
	}

	function addEmail(raw: string) {
		const email = raw.trim().toLowerCase()
		if (!email) return
		if (!isValidEmail(email)) {
			setInputError('Invalid email address')
			return
		}
		if (recipients.emails.includes(email)) {
			setInputError('Already added')
			return
		}
		setInputError(null)
		onChange({ ...recipients, emails: [...recipients.emails, email] })
		setInputValue('')
	}

	function removeEmail(email: string) {
		onChange({ ...recipients, emails: recipients.emails.filter((e) => e !== email) })
	}

	function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
		if (e.key === 'Enter' || e.key === ',') {
			e.preventDefault()
			addEmail(inputValue)
		}
		if (e.key === 'Backspace' && !inputValue && recipients.emails.length > 0) {
			removeEmail(recipients.emails[recipients.emails.length - 1])
		}
	}

	return (
		<div className="space-y-3">
			{/* Mode toggle */}
			<div className="inline-flex rounded-md border border-gray-200 dark:border-slate-600">
				{MODES.map((m) => (
					<button
						key={m.value}
						type="button"
						onClick={() => handleModeChange(m.value)}
						className={clsx(
							'px-3 py-1.5 text-xs font-medium transition-colors first:rounded-l-md last:rounded-r-md',
							recipients.mode === m.value
								? 'bg-indigo-600 text-white dark:bg-indigo-500'
								: 'bg-white text-slate-700 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
						)}
					>
						{m.label}
					</button>
				))}
			</div>

			{recipients.mode === 'all' ? (
				<div className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-700 dark:border-blue-900/50 dark:bg-blue-900/20 dark:text-blue-300">
					This email will be sent to all eligible users in the app.
				</div>
			) : (
				<div>
					{/* Email tags */}
					<div className="flex min-h-[2.5rem] flex-wrap items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2 py-1.5 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800">
						{recipients.emails.map((email) => (
							<span
								key={email}
								className="inline-flex items-center gap-1 rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
							>
								{email}
								<button
									type="button"
									onClick={() => removeEmail(email)}
									className="text-indigo-500 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-200"
								>
									<XMarkIcon className="h-3 w-3" />
								</button>
							</span>
						))}
						<input
							value={inputValue}
							onChange={(e) => {
								setInputValue(e.target.value)
								setInputError(null)
							}}
							onKeyDown={handleKeyDown}
							onBlur={() => {
								if (inputValue.trim()) addEmail(inputValue)
							}}
							placeholder={recipients.emails.length === 0 ? 'Type email and press Enter' : 'Add more…'}
							className="min-w-[10rem] flex-1 border-0 bg-transparent p-0 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
						/>
					</div>
					{inputError && (
						<p className="mt-1 text-xs text-red-600 dark:text-red-400">{inputError}</p>
					)}
					{recipients.emails.length > 0 && (
						<p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
							{recipients.emails.length} recipient{recipients.emails.length !== 1 ? 's' : ''}
						</p>
					)}
				</div>
			)}
		</div>
	)
}
