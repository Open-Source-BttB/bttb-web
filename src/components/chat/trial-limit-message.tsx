'use client'

import { AlertTriangle } from 'lucide-react'
import Link from 'next/link'

interface TrialLimitMessageProps {
	text: string
}

export default function TrialLimitMessage({ text }: TrialLimitMessageProps) {
	return (
		<div className="flex justify-start">
			<div
				role="alert"
				className="max-w-full rounded-2xl rounded-bl-sm border border-amber-200 bg-amber-50/90 px-4 py-3 text-slate-900 md:max-w-[80%] dark:border-amber-800/60 dark:bg-amber-950/25 dark:text-slate-100"
			>
				<div className="flex items-start gap-2.5">
					<AlertTriangle
						className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
						aria-hidden="true"
					/>
					<div className="min-w-0 space-y-2">
						<p className="text-sm leading-relaxed">{text}</p>
						<Link
							href="/"
							className="inline-block text-sm font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
						>
							Create an account to continue
						</Link>
					</div>
				</div>
			</div>
		</div>
	)
}
