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
    <div className="flex h-[calc(100dvh-60px)] max-h-[calc(100dvh-60px)] min-h-0 flex-col overflow-hidden bg-white dark:bg-slate-900">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <Suspense
          fallback={
            <div className="flex flex-1 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Loading reports…
            </div>
          }
        >
          <EmailReportsPage />
        </Suspense>
      </div>
      {children}
    </div>
  )
}
