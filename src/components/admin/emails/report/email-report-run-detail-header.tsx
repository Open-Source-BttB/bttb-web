'use client'

import type { RunReport } from '@/lib/api/email-report-types'
import { Button } from '@/ui-kit'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import { format } from 'date-fns'

interface EmailReportRunDetailHeaderProps {
  run: RunReport | null
  onBack: () => void
}

export function EmailReportRunDetailHeader({ run, onBack }: EmailReportRunDetailHeaderProps) {
  const title = run ? format(new Date(run.fireAt), "EEEE, MMM d, yyyy 'at' HH:mm") : 'Send run'

  return (
    <div className="space-y-1">
      <Button
        plain
        type="button"
        onClick={onBack}
        className="gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
      >
        <ArrowLeftIcon className="h-4 w-4" aria-hidden />
        Back to campaign overview
      </Button>
      <div>
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">Send run</p>
        <h3 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      </div>
    </div>
  )
}
