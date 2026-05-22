'use client'

import type {
	CampaignReport,
	RecipientFilter,
	RecipientLinkStat,
	RecipientStat,
	ReportQueryParams,
	RunReport,
} from '@/lib/api/email-report-types'
import { EmailReportAPI, getReportApiErrorMessage } from '@/lib/api/email-report.api'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import {
	getRecipientsTotalPages,
	RECIPIENTS_PAGE_SIZE,
} from '@/lib/utils/recipients-summary'
import { useCallback, useEffect, useRef, useState } from 'react'

export type DatePreset = 'today' | '7d' | '30d' | '90d' | 'custom'

export interface DateRange {
	from: string
	to: string
}

export function todayDateRange(): DateRange {
	const to = new Date()
	const from = new Date(
		Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate(), 0, 0, 0, 0)
	)
	return { from: from.toISOString(), to: to.toISOString() }
}

export function presetToDateRange(preset: '7d' | '30d' | '90d'): DateRange {
	const to = new Date()
	const from = new Date(to)
	const days = preset === '7d' ? 7 : preset === '30d' ? 30 : 90
	from.setDate(from.getDate() - days)
	return { from: from.toISOString(), to: to.toISOString() }
}

export interface UseEmailReportReturn {
	summary: CampaignReport | null
	runs: RunReport[]
	recipients: RecipientStat[]
	recipientsTotal: number
	recipientsPageSize: number
	recipientsTotalPages: number
	loading: boolean
	recipientsLoading: boolean
	error: string | null

	dateRange: DateRange
	datePreset: DatePreset
	runId: string | null
	recipientFilter: RecipientFilter | null
	recipientSearch: string
	page: number
	hasNextPage: boolean
	showChart: boolean

	setDatePreset: (preset: DatePreset) => void
	setCustomDateRange: (range: DateRange) => void
	setRunId: (id: string | null) => void
	setRecipientFilter: (filter: RecipientFilter | null) => void
	setRecipientSearch: (search: string) => void
	setPage: (page: number) => void
	setShowChart: (show: boolean) => void
	loadRecipients: () => void
	fetchRecipientLinks: (sendId: number) => Promise<RecipientLinkStat[]>
	downloadCsv: () => Promise<void>
	dismissError: () => void
}

export function useEmailReport(emailId: string | null): UseEmailReportReturn {
	const [summary, setSummary] = useState<CampaignReport | null>(null)
	const [runs, setRuns] = useState<RunReport[]>([])
	const [recipients, setRecipients] = useState<RecipientStat[]>([])
	const [recipientsTotal, setRecipientsTotal] = useState(0)
	const [recipientsPageSize, setRecipientsPageSize] = useState(RECIPIENTS_PAGE_SIZE)
	const [loading, setLoading] = useState(false)
	const [recipientsLoading, setRecipientsLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)

	const [dateRange, setDateRange] = useState<DateRange>(todayDateRange)
	const [datePreset, setDatePresetState] = useState<DatePreset>('today')
	const [runId, setRunIdState] = useState<string | null>(null)
	const [recipientFilter, setRecipientFilter] = useState<RecipientFilter | null>(null)
	const [recipientSearch, setRecipientSearch] = useState('')
	const [page, setPage] = useState(1)
	const [showChart, setShowChart] = useState(false)

	const debouncedSearch = useDebouncedValue(recipientSearch, 300)

	const fetchIdRef = useRef(0)
	const recipientsFetchIdRef = useRef(0)

	const buildParams = useCallback(
		(extra?: {
			page?: number
			filter?: RecipientFilter | null
			search?: string
		}): ReportQueryParams => {
			const params: ReportQueryParams = {}
			if (runId) {
				params.runId = runId
			} else {
				params.from = dateRange.from
				params.to = dateRange.to
			}
			const f = extra?.filter !== undefined ? extra.filter : recipientFilter
			if (f) params.filter = f
			const p = extra?.page !== undefined ? extra.page : page
			if (p > 1) params.page = p
			const q = (extra?.search !== undefined ? extra.search : debouncedSearch).trim()
			if (q) params.search = q
			return params
		},
		[dateRange, runId, recipientFilter, page, debouncedSearch]
	)

	const fetchSummaryAndRuns = useCallback(async () => {
		if (!emailId) return
		const id = ++fetchIdRef.current
		setLoading(true)
		setError(null)
		setRecipients([])
		setRecipientsTotal(0)

		const params: ReportQueryParams = {}
		if (runId) {
			params.runId = runId
		} else {
			params.from = dateRange.from
			params.to = dateRange.to
		}

		try {
			const [summaryRes, runsRes] = await Promise.all([
				EmailReportAPI.summary(emailId, params),
				EmailReportAPI.runs(emailId, params),
			])
			if (fetchIdRef.current !== id) return
			setSummary(summaryRes)
			setRuns(runsRes)
		} catch (err) {
			if (fetchIdRef.current !== id) return
			setError(getReportApiErrorMessage(err, 'Failed to load report data.'))
		} finally {
			if (fetchIdRef.current === id) setLoading(false)
		}
	}, [emailId, dateRange, runId])

	const loadRecipients = useCallback(async () => {
		if (!emailId || !runId) return
		const id = ++recipientsFetchIdRef.current
		setRecipientsLoading(true)

		const params = buildParams()
		try {
			const data = await EmailReportAPI.recipients(emailId, params)
			if (recipientsFetchIdRef.current !== id) return
			setRecipients(data.items)
			setRecipientsTotal(data.total)
			setRecipientsPageSize(data.pageSize)
		} catch (err) {
			if (recipientsFetchIdRef.current !== id) return
			setError(getReportApiErrorMessage(err, 'Failed to load recipients.'))
		} finally {
			if (recipientsFetchIdRef.current === id) setRecipientsLoading(false)
		}
	}, [emailId, runId, buildParams])

	const fetchRecipientLinks = useCallback(
		async (sendId: number): Promise<RecipientLinkStat[]> => {
			if (!emailId) return []
			try {
				return await EmailReportAPI.recipientLinks(emailId, sendId)
			} catch (err) {
				setError(getReportApiErrorMessage(err, 'Failed to load recipient links.'))
				return []
			}
		},
		[emailId]
	)

	useEffect(() => {
		setSummary(null)
		setRuns([])
		setRecipients([])
		setRecipientsTotal(0)
		setPage(1)
		setRecipientFilter(null)
		setRecipientSearch('')
		setRunIdState(null)
		setDateRange(todayDateRange())
		setDatePresetState('today')
		setShowChart(false)
	}, [emailId])

	useEffect(() => {
		void fetchSummaryAndRuns()
	}, [fetchSummaryAndRuns])

	useEffect(() => {
		if (runId) {
			void loadRecipients()
		}
	}, [loadRecipients])

	const handleSetDatePreset = useCallback(
		(preset: DatePreset) => {
			setDatePresetState(preset)
			setRunIdState(null)
			setPage(1)
			setRecipients([])
			setRecipientsTotal(0)
			setRecipientSearch('')

			if (preset === 'today') {
				setDateRange(todayDateRange())
			} else if (preset !== 'custom') {
				setDateRange(presetToDateRange(preset))
			}
		},
		[]
	)

	const handleSetCustomDateRange = useCallback((range: DateRange) => {
		setDatePresetState('custom')
		setDateRange(range)
		setRunIdState(null)
		setPage(1)
		setRecipients([])
		setRecipientsTotal(0)
		setRecipientSearch('')
	}, [])

	const handleSetRunId = useCallback((id: string | null) => {
		setRunIdState(id)
		setPage(1)
		setRecipients([])
		setRecipientsTotal(0)
		setRecipientFilter(null)
		setRecipientSearch('')
	}, [])

	const handleSetRecipientFilter = useCallback((filter: RecipientFilter | null) => {
		setRecipientFilter(filter)
		setPage(1)
	}, [])

	const handleSetRecipientSearch = useCallback((search: string) => {
		setRecipientSearch(search)
		setPage(1)
	}, [])

	const handleDownloadCsv = useCallback(async () => {
		if (!emailId) return
		const params = buildParams()
		try {
			await EmailReportAPI.downloadCsv(emailId, params)
		} catch (err) {
			setError(getReportApiErrorMessage(err, 'CSV download failed.'))
		}
	}, [emailId, buildParams])

	const recipientsTotalPages = getRecipientsTotalPages(
		recipientsTotal,
		recipientsPageSize
	)
	const hasNextPage = page < recipientsTotalPages

	return {
		summary,
		runs,
		recipients,
		recipientsTotal,
		recipientsPageSize,
		recipientsTotalPages,
		loading,
		recipientsLoading,
		error,
		dateRange,
		datePreset,
		runId,
		recipientFilter,
		recipientSearch,
		page,
		hasNextPage,
		showChart,
		setDatePreset: handleSetDatePreset,
		setCustomDateRange: handleSetCustomDateRange,
		setRunId: handleSetRunId,
		setRecipientFilter: handleSetRecipientFilter,
		setRecipientSearch: handleSetRecipientSearch,
		setPage,
		setShowChart,
		loadRecipients,
		fetchRecipientLinks,
		downloadCsv: handleDownloadCsv,
		dismissError: () => setError(null),
	}
}
