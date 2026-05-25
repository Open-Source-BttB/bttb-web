'use client'

import type { ReactNode } from 'react'
import { Card, FloatingTooltipTrigger } from '@/components/ui'
import type { CampaignReport } from '@/lib/api/email-report-types'
import { InformationCircleIcon } from '@heroicons/react/24/outline'
import {
	formatReportCount,
	formatReportRate,
	reportNumberClass,
	reportNumberMutedClass,
} from '@/lib/utils/format-report-number'
import clsx from 'clsx'

const TOOLTIPS = {
	delivery:
		'How many messages were sent and confirmed delivered in the selected period.',
	sent: 'Sends with status sent or bounced.',
	delivered: 'Sends with delivered_at set (SES delivery confirmation).',
	opens:
		'Open activity: unique recipients who opened, total open events, and open rate vs delivered.',
	openedUnique: 'Recipients who opened at least once.',
	openedTotal: 'Total open events (can exceed unique opens).',
	openRate: 'openedUnique ÷ delivered × 100.',
	clicks:
		'Link click activity: unique clickers, total clicks, click rate, and click-to-open rate.',
	clickedUnique: 'Recipients who clicked at least one tracked link.',
	clickedTotal: 'Total link click events (can exceed unique clickers).',
	clickRate: 'clickedUnique ÷ delivered × 100.',
	ctor: 'Click-to-open: clickedUnique ÷ openedUnique × 100.',
	issues: 'Bounces and spam complaints for this period.',
	bounced: 'Recipients with a bounce recorded.',
	bounceRate: 'bounced ÷ sent × 100.',
	complained: 'Recipients who filed a spam complaint.',
	complaintRate: 'complained ÷ sent × 100.',
} as const

interface InfoTipProps {
	content: string
	label: string
}

function InfoTip({ content, label }: InfoTipProps) {
	return (
		<FloatingTooltipTrigger content={content} wrapperClassName="inline-flex shrink-0" showDelayMs={200}>
			<button
				type="button"
				className="rounded text-slate-400 transition-colors hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-500 dark:hover:text-slate-300"
				aria-label={label}
			>
				<InformationCircleIcon className="h-3.5 w-3.5" aria-hidden />
			</button>
		</FloatingTooltipTrigger>
	)
}

interface MetricGroupProps {
	title: string
	tooltip: string
	children: ReactNode
}

function MetricGroup({ title, tooltip, children }: MetricGroupProps) {
	return (
		<Card className="flex flex-col p-4 !shadow-none">
			<div className="mb-3 flex items-center gap-1.5 border-b border-gray-200 pb-2 dark:border-slate-700">
				<h4 className="text-xs font-semibold tracking-wider text-slate-700 uppercase dark:text-slate-300">
					{title}
				</h4>
				<InfoTip content={tooltip} label={`About ${title} metrics`} />
			</div>
			<dl className="space-y-2.5">{children}</dl>
		</Card>
	)
}

interface MetricRowProps {
	label: string
	value: string | number
	suffix?: string
	tooltip: string
	muted?: boolean
	highlight?: boolean
}

function MetricRow({ label, value, suffix, tooltip, muted, highlight }: MetricRowProps) {
	return (
		<div className="flex items-baseline justify-between gap-3">
			<dt className="flex min-w-0 items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
				<span className="truncate">{label}</span>
				<InfoTip content={tooltip} label={`About ${label}`} />
			</dt>
			<dd
				className={clsx(
					'shrink-0',
					reportNumberClass,
					muted
						? reportNumberMutedClass
						: highlight
							? 'text-indigo-600 dark:text-indigo-400'
							: 'text-slate-900 dark:text-slate-100'
				)}
			>
				{value}
				{suffix}
			</dd>
		</div>
	)
}

interface EmailReportKpiCardsProps {
	report: CampaignReport | null
}

export function EmailReportKpiCards({ report }: EmailReportKpiCardsProps) {
	if (!report) return null

	return (
		<div className="grid min-w-0 max-w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
			<MetricGroup title="Delivery" tooltip={TOOLTIPS.delivery}>
				<MetricRow
					label="Sent"
					value={formatReportCount(report.sent)}
					tooltip={TOOLTIPS.sent}
				/>
				<MetricRow
					label="Delivered"
					value={formatReportCount(report.delivered)}
					tooltip={TOOLTIPS.delivered}
					muted={report.delivered === 0}
				/>
			</MetricGroup>

			<MetricGroup title="Opens" tooltip={TOOLTIPS.opens}>
				<MetricRow
					label="Unique opens"
					value={formatReportCount(report.openedUnique)}
					tooltip={TOOLTIPS.openedUnique}
					muted={report.openedUnique === 0}
				/>
				<MetricRow
					label="Total opens"
					value={formatReportCount(report.openedTotal)}
					tooltip={TOOLTIPS.openedTotal}
					muted={report.openedTotal === 0}
				/>
				<MetricRow
					label="Open rate"
					value={formatReportRate(report.openRate)}
					suffix="%"
					tooltip={TOOLTIPS.openRate}
					highlight={report.openRate > 0}
					muted={report.openRate === 0}
				/>
			</MetricGroup>

			<MetricGroup title="Link clicks" tooltip={TOOLTIPS.clicks}>
				<MetricRow
					label="Unique clickers"
					value={formatReportCount(report.clickedUnique)}
					tooltip={TOOLTIPS.clickedUnique}
					highlight={report.clickedUnique > 0}
				/>
				<MetricRow
					label="Total clicks"
					value={formatReportCount(report.clickedTotal)}
					tooltip={TOOLTIPS.clickedTotal}
					highlight={report.clickedTotal > 0}
				/>
				<MetricRow
					label="Click rate"
					value={formatReportRate(report.clickRate)}
					suffix="%"
					tooltip={TOOLTIPS.clickRate}
					highlight={report.clickRate > 0}
					muted={report.clickRate === 0}
				/>
				<MetricRow
					label="CTOR"
					value={formatReportRate(report.ctor)}
					suffix="%"
					tooltip={TOOLTIPS.ctor}
					muted={report.ctor === 0}
				/>
			</MetricGroup>

			<MetricGroup title="Bounces & complaints" tooltip={TOOLTIPS.issues}>
				<MetricRow
					label="Bounced"
					value={formatReportCount(report.bounced)}
					tooltip={TOOLTIPS.bounced}
					muted={report.bounced === 0}
					highlight={report.bounced > 0}
				/>
				<MetricRow
					label="Bounce rate"
					value={formatReportRate(report.bounceRate)}
					suffix="%"
					tooltip={TOOLTIPS.bounceRate}
					muted={report.bounceRate === 0}
					highlight={report.bounceRate > 0}
				/>
				<MetricRow
					label="Complained"
					value={formatReportCount(report.complained)}
					tooltip={TOOLTIPS.complained}
					muted={report.complained === 0}
					highlight={report.complained > 0}
				/>
				<MetricRow
					label="Complaint rate"
					value={formatReportRate(report.complaintRate)}
					suffix="%"
					tooltip={TOOLTIPS.complaintRate}
					muted={report.complaintRate === 0}
					highlight={report.complaintRate > 0}
				/>
			</MetricGroup>
		</div>
	)
}
