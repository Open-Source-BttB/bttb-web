/** ISO-8601 date-time strings from Go time.Time JSON encoding */
type ISODateTime = string

/** YYYY-MM-DD day bucket in series */
type ISODate = string

export interface DailyMetricPoint {
	day: ISODate
	sent: number
	delivered: number
	openedUnique: number
	openedTotal: number
	clickedUnique: number
	clickedTotal: number
	bounced: number
	complained: number
}

export interface CampaignReport {
	emailId: string
	from: ISODateTime
	to: ISODateTime
	sent: number
	delivered: number
	openedUnique: number
	openedTotal: number
	clickedUnique: number
	clickedTotal: number
	bounced: number
	complained: number
	/** Percentages 0-100, computed server-side */
	openRate: number
	clickRate: number
	ctor: number
	bounceRate: number
	complaintRate: number
	series: DailyMetricPoint[]
}

export interface RunReport {
	runId: number
	fireAt: ISODateTime
	recipients: number
	sent: number
	delivered: number
	openedUnique: number
	openedTotal: number
	clickedUnique: number
	clickedTotal: number
	bounced: number
	complained: number
	startedAt: ISODateTime
	completedAt?: ISODateTime
}

export type EmailSendStatus =
	| 'pending'
	| 'sending'
	| 'sent'
	| 'failed'
	| 'bounced'

export interface RecipientStat {
	emailSendId: number
	toAddress: string
	status: EmailSendStatus
	sentAt?: ISODateTime
	deliveredAt?: ISODateTime
	firstOpenedAt?: ISODateTime
	lastOpenedAt?: ISODateTime
	firstClickedAt?: ISODateTime
	lastClickedAt?: ISODateTime
	bouncedAt?: ISODateTime
	bounceType?: string
	bounceSubtype?: string
	complainedAt?: ISODateTime
	complaintType?: string
	openCount: number
	clickCount: number
}

export interface LinkStat {
	url: string
	isAuth: boolean
	uniqueClicks: number
	totalClicks: number
}

export interface RecipientLinkStat {
	url: string
	isAuth: boolean
	clickCount: number
	lastClick?: ISODateTime
}

export type RecipientFilter =
	| 'opened'
	| 'clicked'
	| 'bounced'
	| 'complained'
	| 'notopened'

export interface RecipientsPage {
	items: RecipientStat[]
	total: number
	page: number
	pageSize: number
}

export interface ReportQueryParams {
	from?: string
	to?: string
	runId?: string
	page?: number
	filter?: RecipientFilter
	/** Case-insensitive substring match on to_address */
	search?: string
}
