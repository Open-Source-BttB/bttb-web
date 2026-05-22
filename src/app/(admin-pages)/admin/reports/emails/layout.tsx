import { EmailReportsPage } from '@/components/admin/reports/email-reports-page'
import type { ReactNode } from 'react'
import { Suspense } from 'react'

/**
 * Email reports area layout.
 *
 * Renders the client shell in a layout so the campaign picker persists across
 * navigations (same pattern as the emails management area).
 */
export default function AdminEmailReportsLayout({ children }: { children: ReactNode }) {
	return (
		<>
			<Suspense
				fallback={
					<div className="flex h-[calc(100dvh-60px)] items-center justify-center text-sm text-slate-500 dark:text-slate-400">
						Loading reports…
					</div>
				}
			>
				<EmailReportsPage />
			</Suspense>
			{children}
		</>
	)
}
