'use client'

import { FloatingTooltipTrigger } from '@/components/ui'
import type { RunReport } from '@/lib/api/email-report-types'
import { formatReportCount, reportTableNumberClass } from '@/lib/utils/format-report-number'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui-kit'
import { ChevronRightIcon, InformationCircleIcon } from '@heroicons/react/24/outline'
import clsx from 'clsx'
import { format } from 'date-fns'
import { useMemo } from 'react'

const RUN_COLUMN_TOOLTIPS = {
  dateTime: 'When this send run was scheduled to fire (fire_at).',
  recipients: 'Number of recipients targeted in this run.',
  sent: 'Sends with status sent or bounced for this run.',
  delivered: 'Sends confirmed delivered by SES (delivered_at is set).',
  openedUnique: 'Unique recipients who opened at least once.',
  openedTotal: 'Total open events for this run (can exceed unique opens).',
  clickedUnique: 'Unique recipients who clicked at least one tracked link.',
  clickedTotal: 'Total link click events for this run (can exceed unique clickers).',
  bounced: 'Recipients with a bounce recorded for this run.',
  complained: 'Recipients who filed a spam complaint for this run.',
} as const

interface RunTableHeaderProps {
  label: string
  tooltip: string
  className?: string
}

function RunTableHeader({ label, tooltip, className }: RunTableHeaderProps) {
  const isRight = className?.includes('text-right')
  return (
    <TableHeader className={className}>
      <span className={clsx('inline-flex items-center gap-1', isRight ? 'justify-end' : 'justify-start')}>
        {label}
        <FloatingTooltipTrigger content={tooltip} wrapperClassName="inline-flex shrink-0" showDelayMs={200}>
          <button
            type="button"
            className="rounded text-slate-400 transition-colors hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-500 dark:hover:text-slate-300"
            aria-label={`About ${label}`}
            onClick={(e) => e.stopPropagation()}
          >
            <InformationCircleIcon className="h-3.5 w-3.5" aria-hidden />
          </button>
        </FloatingTooltipTrigger>
      </span>
    </TableHeader>
  )
}

const NUM_CELL = clsx('text-right', reportTableNumberClass)

function metricCell(value: number, highlight?: 'positive' | 'negative') {
  const formatted = formatReportCount(value)
  if (highlight === 'negative' && value > 0) {
    return <span className={clsx(reportTableNumberClass, 'text-red-600 dark:text-red-400')}>{formatted}</span>
  }
  if (highlight === 'positive' && value > 0) {
    return <span className={clsx(reportTableNumberClass, 'text-indigo-600 dark:text-indigo-400')}>{formatted}</span>
  }
  return formatted
}

interface EmailReportRunsTableProps {
  runs: RunReport[]
  onSelectRun: (runId: string) => void
}

export function EmailReportRunsTable({ runs, onSelectRun }: EmailReportRunsTableProps) {
  const sortedRuns = useMemo(
    () => [...runs].sort((a, b) => new Date(b.fireAt).getTime() - new Date(a.fireAt).getTime()),
    [runs]
  )

  if (runs.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-slate-50 px-4 py-6 text-center dark:border-slate-700 dark:bg-slate-800">
        <p className="text-sm text-slate-500 dark:text-slate-400">No runs recorded for this period.</p>
      </div>
    )
  }

  return (
    <div className="space-y-1">
      <p className="text-xs text-slate-500 dark:text-slate-400">Click a run to view its metrics and recipients.</p>
      <div className="min-w-0 overflow-hidden rounded-lg border border-gray-200 dark:border-slate-700">
        <Table dense className="!mx-0 overscroll-contain">
          <TableHead>
            <TableRow>
              <RunTableHeader label="Date & Time" tooltip={RUN_COLUMN_TOOLTIPS.dateTime} />
              <RunTableHeader label="Recipients" tooltip={RUN_COLUMN_TOOLTIPS.recipients} className="text-right" />
              <RunTableHeader label="Sent" tooltip={RUN_COLUMN_TOOLTIPS.sent} className="text-right" />
              <RunTableHeader label="Delivered" tooltip={RUN_COLUMN_TOOLTIPS.delivered} className="text-right" />
              <RunTableHeader label="Unique opens" tooltip={RUN_COLUMN_TOOLTIPS.openedUnique} className="text-right" />
              <RunTableHeader label="Total opens" tooltip={RUN_COLUMN_TOOLTIPS.openedTotal} className="text-right" />
              <RunTableHeader
                label="Unique clickers"
                tooltip={RUN_COLUMN_TOOLTIPS.clickedUnique}
                className="text-right"
              />
              <RunTableHeader label="Total clicks" tooltip={RUN_COLUMN_TOOLTIPS.clickedTotal} className="text-right" />
              <RunTableHeader label="Bounced" tooltip={RUN_COLUMN_TOOLTIPS.bounced} className="text-right" />
              <RunTableHeader label="Complained" tooltip={RUN_COLUMN_TOOLTIPS.complained} className="text-right" />
              <TableHeader className="w-8" aria-hidden />
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedRuns.map((run) => {
              return (
                <TableRow
                  key={run.runId}
                  className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  onClick={() => onSelectRun(String(run.runId))}
                >
                  <TableCell className="font-medium">
                    <div className="text-sm">{format(new Date(run.fireAt), 'EEE, MMM d, yyyy')}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {format(new Date(run.fireAt), 'HH:mm')}
                    </div>
                  </TableCell>
                  <TableCell className={NUM_CELL}>{formatReportCount(run.recipients)}</TableCell>
                  <TableCell className={NUM_CELL}>{formatReportCount(run.sent)}</TableCell>
                  <TableCell className={NUM_CELL}>{formatReportCount(run.delivered)}</TableCell>
                  <TableCell className={NUM_CELL}>{metricCell(run.openedUnique, 'positive')}</TableCell>
                  <TableCell className={NUM_CELL}>{metricCell(run.openedTotal, 'positive')}</TableCell>
                  <TableCell className={NUM_CELL}>{metricCell(run.clickedUnique, 'positive')}</TableCell>
                  <TableCell className={NUM_CELL}>{metricCell(run.clickedTotal, 'positive')}</TableCell>
                  <TableCell className={NUM_CELL}>{metricCell(run.bounced, 'negative')}</TableCell>
                  <TableCell className={NUM_CELL}>
                    {run.complained > 0 ? (
                      <span className={clsx(reportTableNumberClass, 'text-amber-600 dark:text-amber-400')}>
                        {formatReportCount(run.complained)}
                      </span>
                    ) : (
                      formatReportCount(run.complained)
                    )}
                  </TableCell>
                  <TableCell className="w-8 text-right">
                    <ChevronRightIcon className="inline h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
