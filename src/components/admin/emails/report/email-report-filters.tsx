'use client'

import type { DatePreset, DateRange } from '@/hooks/use-email-report'
import type { RunReport } from '@/lib/api/email-report-types'
import { Input } from '@/ui-kit'
import { ChartBarIcon } from '@heroicons/react/24/outline'
import clsx from 'clsx'
import { format } from 'date-fns'
import { useCallback } from 'react'

const PRESETS: { value: DatePreset; label: string; shortLabel: string }[] = [
  { value: 'today', label: 'Today', shortLabel: 'Today' },
  { value: '7d', label: '7 Days', shortLabel: '7D' },
  { value: '30d', label: '30 Days', shortLabel: '30D' },
  { value: '90d', label: '90 Days', shortLabel: '90D' },
  { value: 'custom', label: 'Custom', shortLabel: 'Cust.' },
]

interface EmailReportFiltersProps {
  dateRange: DateRange
  datePreset: DatePreset
  runId: string | null
  runs: RunReport[]
  showChart: boolean
  hasMultipleDays: boolean
  onDatePresetChange: (preset: DatePreset) => void
  onCustomDateRangeChange: (range: DateRange) => void
  onRunIdChange: (runId: string | null) => void
  onShowChartChange: (show: boolean) => void
}

export function EmailReportFilters({
  dateRange,
  datePreset,
  runId,
  showChart,
  hasMultipleDays,
  onDatePresetChange,
  onCustomDateRangeChange,
  onShowChartChange,
}: EmailReportFiltersProps) {
  const handleFromChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value
      if (!val) return
      onCustomDateRangeChange({ ...dateRange, from: new Date(val).toISOString() })
    },
    [dateRange, onCustomDateRangeChange]
  )

  const handleToChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value
      if (!val) return
      onCustomDateRangeChange({ ...dateRange, to: new Date(val).toISOString() })
    },
    [dateRange, onCustomDateRangeChange]
  )

  const fromDate = format(new Date(dateRange.from), 'yyyy-MM-dd')
  const toDate = format(new Date(dateRange.to), 'yyyy-MM-dd')

  const presetButtonClass = (active: boolean) =>
    clsx(
      'rounded-md px-2 py-1.5 text-xs font-medium transition-colors sm:px-3',
      active
        ? 'bg-indigo-600 text-white dark:bg-indigo-500'
        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700'
    )

  return (
    <div className="max-w-full min-w-0 flex-1 space-y-2 lg:flex-none">
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        <div
          className={clsx(
            'flex w-full min-w-0 flex-1 rounded-lg border border-gray-200 p-0.5',
            'lg:w-auto lg:max-w-xl lg:flex-none dark:border-slate-700'
          )}
        >
          {PRESETS.map(({ value, label, shortLabel }) => {
            const active = datePreset === value && !runId
            return (
              <button
                key={value}
                type="button"
                onClick={() => onDatePresetChange(value)}
                aria-label={label}
                title={label}
                className={clsx(presetButtonClass(active), 'min-w-0 flex-1 lg:flex-none')}
              >
                <span className="sm:hidden">{shortLabel}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            )
          })}
        </div>

        {hasMultipleDays && (
          <button
            type="button"
            onClick={() => onShowChartChange(!showChart)}
            aria-label={showChart ? 'Hide chart' : 'Show chart'}
            title={showChart ? 'Hide chart' : 'Show chart'}
            className={clsx(
              'inline-flex shrink-0 items-center justify-center rounded-md border p-1.5 text-xs font-medium transition-colors sm:gap-1.5 sm:px-2.5',
              showChart
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                : 'border-gray-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
            )}
          >
            <ChartBarIcon className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
            <span className="hidden sm:inline">Chart</span>
          </button>
        )}
      </div>

      {datePreset === 'custom' && (
        <div className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-x-2 gap-y-2 sm:max-w-md sm:grid-cols-[auto_1fr_auto_1fr] sm:gap-x-3 lg:max-w-xl">
          <label htmlFor="email-report-from-date" className="text-xs text-slate-600 select-none dark:text-slate-400">
            From
          </label>
          <Input
            id="email-report-from-date"
            type="date"
            value={fromDate}
            onChange={handleFromChange}
            className="w-full min-w-0 text-xs"
          />
          <label htmlFor="email-report-to-date" className="text-xs text-slate-600 select-none dark:text-slate-400">
            To
          </label>
          <Input
            id="email-report-to-date"
            type="date"
            value={toDate}
            onChange={handleToChange}
            className="w-full min-w-0 text-xs"
          />
        </div>
      )}
    </div>
  )
}
