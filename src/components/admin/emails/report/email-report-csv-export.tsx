'use client'

import { Button } from '@/ui-kit'
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline'
import clsx from 'clsx'

interface EmailReportCsvExportProps {
  onClick: () => void
  className?: string
}

export function EmailReportCsvExport({ onClick, className }: EmailReportCsvExportProps) {
  return (
    <Button
      plain
      type="button"
      onClick={onClick}
      aria-label="Export CSV"
      title="Export CSV"
      className={clsx(
        'shrink-0 gap-1.5 p-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 sm:px-2.5 dark:text-slate-400 dark:hover:text-slate-200',
        className
      )}
    >
      <ArrowDownTrayIcon className="h-4 w-4 shrink-0" aria-hidden />
      <span className="hidden sm:inline">Export CSV</span>
    </Button>
  )
}
