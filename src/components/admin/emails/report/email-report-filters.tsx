'use client'

import type { RunReport } from '@/lib/api/email-report-types'
import type { DatePreset, DateRange } from '@/hooks/use-email-report'
import { Button, Field, Input, Label } from '@/ui-kit'
import { ArrowDownTrayIcon, ChartBarIcon } from '@heroicons/react/24/outline'
import { useCallback } from 'react'
import { format } from 'date-fns'
import clsx from 'clsx'

const PRESETS: { value: DatePreset; label: string }[] = [
	{ value: 'today', label: 'Today' },
	{ value: '7d', label: '7 Days' },
	{ value: '30d', label: '30 Days' },
	{ value: '90d', label: '90 Days' },
	{ value: 'custom', label: 'Custom' },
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
	onDownloadCsv: () => void
}

export function EmailReportFilters({
	dateRange,
	datePreset,
	runId,
	runs,
	showChart,
	hasMultipleDays,
	onDatePresetChange,
	onCustomDateRangeChange,
	onRunIdChange,
	onShowChartChange,
	onDownloadCsv,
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

	return (
		<div className="flex flex-wrap items-center gap-3">
			{/* Period presets */}
			<div className="flex rounded-lg border border-gray-200 p-0.5 dark:border-slate-700">
				{PRESETS.map(({ value, label }) => (
					<button
						key={value}
						type="button"
						onClick={() => onDatePresetChange(value)}
						className={clsx(
							'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
							datePreset === value && !runId
								? 'bg-indigo-600 text-white dark:bg-indigo-500'
								: 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700'
						)}
					>
						{label}
					</button>
				))}
			</div>

			{/* Custom date range inputs */}
			{datePreset === 'custom' && (
				<>
					<Field className="flex items-center gap-1.5">
						<Label className="text-xs">From</Label>
						<Input
							type="date"
							value={fromDate}
							onChange={handleFromChange}
							className="w-32 text-xs"
						/>
					</Field>
					<Field className="flex items-center gap-1.5">
						<Label className="text-xs">To</Label>
						<Input
							type="date"
							value={toDate}
							onChange={handleToChange}
							className="w-32 text-xs"
						/>
					</Field>
				</>
			)}

			{/* Chart toggle — only when multi-day range */}
			{hasMultipleDays && (
				<button
					type="button"
					onClick={() => onShowChartChange(!showChart)}
					className={clsx(
						'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors',
						showChart
							? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
							: 'border-gray-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
					)}
					aria-label={showChart ? 'Hide chart' : 'Show chart'}
				>
					<ChartBarIcon className="h-3.5 w-3.5" />
					Chart
				</button>
			)}

			{/* CSV export */}
			<Button plain onClick={onDownloadCsv} className="ml-auto gap-1.5 text-xs">
				<ArrowDownTrayIcon className="h-4 w-4" />
				Export CSV
			</Button>
		</div>
	)
}
