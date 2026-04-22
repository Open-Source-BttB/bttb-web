export type EmailStatus = 'draft' | 'scheduled' | 'sent' | 'active'

/** Backend: manual | all | list (list requires listIds) */
export type RecipientMode = 'manual' | 'all' | 'list'
export type ScheduleType = 'none' | 'one-time' | 'recurring'
export type EmailBlockType = 'text' | 'link' | 'image' | 'predefined'

export interface EmailRecipients {
	mode: RecipientMode
	emails: string[]
	/** Required when mode === 'list' */
	listIds?: string[]
}

export interface TextBlock {
	type: 'text'
	id: string
	content: string
}

export interface LinkBlock {
	type: 'link'
	id: string
	url: string
	label: string
}

export interface ImageBlock {
	type: 'image'
	id: string
	src: string
	alt?: string
	linkUrl?: string
}

export interface PredefinedBlock {
	type: 'predefined'
	id: string
	templateKey: string
}

export type EmailBlock = TextBlock | LinkBlock | ImageBlock | PredefinedBlock

export interface EmailSchedule {
	type: ScheduleType
	scheduledDate?: string
	scheduledTime?: string
	scheduledTimezone?: string
	recurringDays?: number[]
	recurringTime?: string
	recurringTimezone?: string
}

export interface ImageUploadResult {
	url: string
	filename: string
}

/** Row from GET/POST/PATCH /email-lists */
export interface EmailList {
	id: string
	name: string
	description?: string
	createdByUserId: string
	createdAt: string
	updatedAt: string
	addressCount: number
	campaignCount: number
}

export interface EmailItem {
	id: string
	name: string
	description?: string
	subject: string
	recipients: EmailRecipients
	blocks: EmailBlock[]
	schedule: EmailSchedule
	isDailyEmail: boolean
	status: EmailStatus
	createdAt: string
	updatedAt: string
	createdBy: string
	lastSentAt?: string
}

export interface EmailItemPayload {
	name: string
	description?: string
	subject: string
	recipients: EmailRecipients
	blocks: EmailBlock[]
	schedule: EmailSchedule
	isDailyEmail: boolean
}

export interface PredefinedBlockTemplate {
	templateKey: string
	label: string
	description: string
}

export const PREDEFINED_BLOCK_TEMPLATES: PredefinedBlockTemplate[] = [
	{
		templateKey: 'ai-personalized-greeting',
		label: 'AI Personalized Greeting',
		description: 'AI-generated greeting from user memories',
	},
	{
		templateKey: 'user-progress-summary',
		label: 'User Progress Summary',
		description: 'Recent activity and milestones',
	},
	{
		templateKey: 'recommended-content',
		label: 'Recommended Content',
		description: 'AI-curated content suggestions',
	},
	{
		templateKey: 'daily-inspiration',
		label: 'Daily Inspiration',
		description: 'Personalized motivational message',
	},
	{
		templateKey: 'workout-reminder',
		label: 'Workout Reminder',
		description: 'Personalized workout suggestion',
	},
]
