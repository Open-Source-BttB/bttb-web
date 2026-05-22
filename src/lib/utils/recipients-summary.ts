import type { RecipientFilter } from '@/lib/api/email-report-types'
import { formatReportCount } from './format-report-number'

export const RECIPIENTS_PAGE_SIZE = 100

const FILTER_LABELS: Record<RecipientFilter, string> = {
	opened: 'Opened',
	clicked: 'Clicked',
	bounced: 'Bounced',
	complained: 'Complained',
	notopened: 'Not opened',
}

export interface RecipientsSummaryInput {
	page: number
	pageSize: number
	rowCount: number
	total: number
	filter: RecipientFilter | null
	search: string
}

export interface RecipientsSummary {
	primary: string
	secondary?: string
}

function plural(n: number): string {
	return n === 1 ? 'recipient' : 'recipients'
}

function scopeSuffix(filter: RecipientFilter | null, search: string): string {
	const parts: string[] = []
	if (filter) parts.push(`matching “${FILTER_LABELS[filter]}”`)
	const q = search.trim()
	if (q) parts.push(`matching “${q}”`)
	if (parts.length === 0) return ''
	return ` ${parts.join(' and ')}`
}

export function getRecipientsTotalPages(total: number, pageSize: number): number {
	if (total <= 0) return 1
	return Math.ceil(total / pageSize)
}

export function getRecipientsSummary(input: RecipientsSummaryInput): RecipientsSummary {
	const { page, pageSize, rowCount, total, filter, search } = input
	const scope = scopeSuffix(filter, search)
	const start = rowCount === 0 ? 0 : (page - 1) * pageSize + 1
	const end = (page - 1) * pageSize + rowCount
	const totalPages = getRecipientsTotalPages(total, pageSize)

	if (total === 0 && page === 1) {
		const q = search.trim()
		if (q && filter) {
			return { primary: `No recipients matching “${q}” and “${FILTER_LABELS[filter]}”` }
		}
		if (q) {
			return { primary: `No recipients matching “${q}”` }
		}
		if (filter) {
			return { primary: `No recipients matching “${FILTER_LABELS[filter]}”` }
		}
		return { primary: 'No recipients in this run' }
	}

	const countLabel = `${formatReportCount(total)} ${plural(total)}`

	if (totalPages === 1) {
		return { primary: `${countLabel}${scope}` }
	}

	return {
		primary: `${countLabel}${scope}`,
		secondary: `Showing ${formatReportCount(start)}–${formatReportCount(end)} · Page ${formatReportCount(page)} of ${formatReportCount(totalPages)}`,
	}
}
