'use client'

import Link from 'next/link'
import { ReactNode } from 'react'

interface PublicChatHeaderProps {
	rightActions?: ReactNode
}

export default function PublicChatHeader({ rightActions }: PublicChatHeaderProps) {
	return (
		<div className="relative shrink-0 border-b border-gray-200 bg-white px-3 py-1.5 text-sm text-slate-500 sm:px-4 sm:py-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
			<div className="mx-auto flex w-full max-w-4xl items-center gap-1.5 px-1 sm:min-h-10 sm:gap-3 sm:px-2 lg:min-h-12">
				<p className="min-w-0 flex-1 text-[11px] leading-snug text-slate-600 sm:text-sm sm:leading-normal dark:text-slate-400">
					<span className="sm:hidden">
						Guest trial.{' '}
						<Link
							href="/"
							className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
						>
							Sign up free
						</Link>{' '}
						for full access.
					</span>
					<span className="hidden sm:inline">
						You&apos;re chatting as a guest.{' '}
						<Link
							href="/"
							className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
						>
							Sign up for free
						</Link>{' '}
						to unlock the full experience.
					</span>
				</p>
				{rightActions !== undefined ? (
					<div className="shrink-0">{rightActions}</div>
				) : null}
			</div>
		</div>
	)
}
