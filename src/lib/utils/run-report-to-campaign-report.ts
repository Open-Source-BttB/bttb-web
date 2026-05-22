import type { CampaignReport, RunReport } from '@/lib/api/email-report-types'

function rate(numerator: number, denominator: number): number {
	if (denominator <= 0) return 0
	return (numerator / denominator) * 100
}

/** Build KPI card metrics from a single run row (authoritative per-run counts). */
export function runReportToCampaignReport(
	run: RunReport,
	emailId: string
): CampaignReport {
	const sent = run.sent ?? 0
	const delivered = run.delivered ?? 0
	const openedUnique = run.openedUnique ?? 0
	const openedTotal = run.openedTotal ?? 0
	const clickedUnique = run.clickedUnique ?? 0
	const clickedTotal = run.clickedTotal ?? 0
	const bounced = run.bounced ?? 0
	const complained = run.complained ?? 0

	return {
		emailId,
		from: run.fireAt,
		to: run.fireAt,
		sent,
		delivered,
		openedUnique,
		openedTotal,
		clickedUnique,
		clickedTotal,
		bounced,
		complained,
		openRate: rate(openedUnique, delivered),
		clickRate: rate(clickedUnique, delivered),
		ctor: rate(clickedUnique, openedUnique),
		bounceRate: rate(bounced, sent),
		complaintRate: rate(complained, sent),
		series: [],
	}
}
