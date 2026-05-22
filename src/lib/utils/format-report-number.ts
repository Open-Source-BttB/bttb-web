/** Locale-formatted integers for report dashboards (e.g. 12,234,554). */
export function formatReportCount(value: number): string {
	return value.toLocaleString('en-US')
}

/** Percentages 0–100 with up to one decimal when needed. */
export function formatReportRate(value: number): string {
	if (value % 1 === 0) return formatReportCount(value)
	return value.toLocaleString('en-US', {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1,
	})
}

/** Numeric values in KPI cards (between original sm and previous xl). */
export const reportNumberClass =
	'font-semibold tabular-nums text-base sm:text-lg'

/** Numeric values in report tables (slightly smaller than cards). */
export const reportTableNumberClass =
	'font-semibold tabular-nums text-sm sm:text-base'

export const reportNumberMutedClass =
	'text-slate-400 dark:text-slate-500'
