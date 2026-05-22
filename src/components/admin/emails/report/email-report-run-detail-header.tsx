'use client'

import type { RunReport } from '@/lib/api/email-report-types'
import { Button, Text } from '@/ui-kit'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import { format } from 'date-fns'

interface EmailReportRunDetailHeaderProps {
	run: RunReport | null
	onBack: () => void
}

export function EmailReportRunDetailHeader({
	run,
	onBack,
}: EmailReportRunDetailHeaderProps) {
	const title = run
		? format(new Date(run.fireAt), "EEEE, MMM d, yyyy 'at' HH:mm")
		: 'Send run'

	return (
		<div className="rounded-lg border border-gray-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
			<Button
				plain
				type="button"
				onClick={onBack}
				className="mb-2 gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
			>
				<ArrowLeftIcon className="h-4 w-4" aria-hidden />
				Back to campaign overview
			</Button>
			<div>
				<p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
					Send run
				</p>
				<h3 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
					{title}
				</h3>
				<Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">
					Metrics and recipient activity for this send run only.
				</Text>
			</div>
		</div>
	)
}
