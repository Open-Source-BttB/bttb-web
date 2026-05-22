'use client'

import { Spinner } from '@/components/ui'
import { useEmailReport } from '@/hooks/use-email-report'
import type { EmailItem } from '@/lib/api/email-types'
import { runReportToCampaignReport } from '@/lib/utils/run-report-to-campaign-report'
import { Heading, Text } from '@/ui-kit'
import { useMemo } from 'react'
import { EmailReportChart } from './email-report-chart'
import { EmailReportFilters } from './email-report-filters'
import { EmailReportKpiCards } from './email-report-kpi-cards'
import { EmailReportRecipientsTable } from './email-report-recipients-table'
import { EmailReportRunDetailHeader } from './email-report-run-detail-header'
import { EmailReportRunsTable } from './email-report-runs-table'

interface EmailReportDashboardProps {
	emailId: string
	campaign?: Pick<EmailItem, 'name' | 'subject' | 'lastSentAt'> | null
}

export function EmailReportDashboard({ emailId, campaign }: EmailReportDashboardProps) {
	const report = useEmailReport(emailId)

	const hasMultipleDays = (report.summary?.series?.length ?? 0) > 1
	const isRunDetailView = Boolean(report.runId)

	const selectedRun = useMemo(
		() => report.runs.find((r) => String(r.runId) === report.runId) ?? null,
		[report.runs, report.runId]
	)

	const kpiReport = useMemo(() => {
		if (isRunDetailView && selectedRun) {
			return runReportToCampaignReport(selectedRun, emailId)
		}
		return report.summary
	}, [isRunDetailView, selectedRun, report.summary, emailId])

	return (
		<div className="space-y-5">
			{/* Header */}
			{campaign && (
				<div className="flex items-baseline gap-3">
					<Heading level={3} className="text-base font-semibold text-slate-900 dark:text-slate-100">
						{campaign.name}
					</Heading>
					{campaign.subject && (
						<Text className="text-sm text-slate-500 dark:text-slate-400">
							{campaign.subject}
						</Text>
					)}
				</div>
			)}

			{/* Error banner */}
			{report.error && (
				<div className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
					{report.error}
					<button
						type="button"
						onClick={report.dismissError}
						className="ml-2 font-medium underline"
					>
						Dismiss
					</button>
				</div>
			)}

			{/* Filters */}
			<EmailReportFilters
				dateRange={report.dateRange}
				datePreset={report.datePreset}
				runId={report.runId}
				runs={report.runs}
				showChart={report.showChart}
				hasMultipleDays={hasMultipleDays}
				onDatePresetChange={report.setDatePreset}
				onCustomDateRangeChange={report.setCustomDateRange}
				onRunIdChange={report.setRunId}
				onShowChartChange={report.setShowChart}
				onDownloadCsv={() => void report.downloadCsv()}
			/>

			{isRunDetailView && (
				<EmailReportRunDetailHeader
					run={selectedRun}
					onBack={() => report.setRunId(null)}
				/>
			)}

			{report.loading ? (
				<div className="flex items-center justify-center py-16">
					<div className="text-center">
						<Spinner className="mx-auto mb-3 h-8 w-8" />
						<p className="text-sm text-slate-500 dark:text-slate-400">
							{isRunDetailView ? 'Loading run details…' : 'Loading report data…'}
						</p>
					</div>
				</div>
			) : isRunDetailView ? (
				<>
					<EmailReportKpiCards report={kpiReport} />

					<section aria-label="Recipients">
						<h3 className="mb-2 text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
							Recipients
						</h3>
						<EmailReportRecipientsTable
							recipients={report.recipients}
							recipientsTotal={report.recipientsTotal}
							recipientsPageSize={report.recipientsPageSize}
							recipientsTotalPages={report.recipientsTotalPages}
							recipientsLoading={report.recipientsLoading}
							page={report.page}
							hasNextPage={report.hasNextPage}
							recipientFilter={report.recipientFilter}
							recipientSearch={report.recipientSearch}
							onRecipientFilterChange={report.setRecipientFilter}
							onRecipientSearchChange={report.setRecipientSearch}
							onPageChange={report.setPage}
							fetchRecipientLinks={report.fetchRecipientLinks}
						/>
					</section>
				</>
			) : (
				<>
					<EmailReportKpiCards report={report.summary} />

					{report.showChart && hasMultipleDays && (
						<section aria-label="Metrics chart">
							<EmailReportChart series={report.summary?.series ?? []} />
						</section>
					)}

					<section aria-label="Send runs">
						<h3 className="mb-2 text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
							Runs
						</h3>
						<EmailReportRunsTable
							runs={report.runs}
							onSelectRun={report.setRunId}
						/>
					</section>
				</>
			)}
		</div>
	)
}
