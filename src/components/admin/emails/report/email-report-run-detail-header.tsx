'use client'

import type { RunReport } from '@/lib/api/email-report-types'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import { format } from 'date-fns'

interface EmailReportRunDetailHeaderProps {
	run: RunReport | null
	onBack: () => void
}

export function EmailReportRunDetailHeader({ run, onBack }: EmailReportRunDetailHeaderProps) {
	const title = run ? format(new Date(run.fireAt), "EEEE, MMM d, yyyy 'at' HH:mm") : 'Send run'

	return (
		<nav aria-label="Run detail navigation" className="space-y-3">
			<button
				type="button"
				onClick={onBack}
				className="inline-flex w-fit items-center gap-2 rounded-md border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 shadow-sm transition-colors hover:border-indigo-300 hover:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 dark:hover:border-indigo-600 dark:hover:bg-indigo-900/60 dark:focus-visible:ring-offset-slate-900"
			>
				<span
					className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white dark:bg-indigo-500"
					aria-hidden
				>
					<ArrowLeftIcon className="h-3.5 w-3.5" />
				</span>
				Back to campaign overview
			</button>

			<div className="border-l-2 border-indigo-200 pl-3 dark:border-indigo-700">
				<p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
					Send run
				</p>
				<h3 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
					{title}
				</h3>
			</div>
		</nav>
	)
}
