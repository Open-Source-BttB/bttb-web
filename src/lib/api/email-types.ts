export type EmailStatus = 'draft' | 'scheduled' | 'sent' | 'active'

/** Backend: manual | all | list (list requires listIds) */
export type RecipientMode = 'manual' | 'all' | 'list'
export type ScheduleType = 'none' | 'one-time' | 'recurring'
export type EmailBlockType = 'text' | 'link' | 'auth-link' | 'image' | 'predefined'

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

/**
 * Absolute URL link (e.g. https://example.com). Use for sending users outside the app.
 */
export interface LinkBlock {
  type: 'link'
  id: string
  /** Absolute URL (https://...) */
  url: string
  label: string
  /**
   * When true, the backend should render this as a CTA button. When false or
   * omitted, render as an inline text link.
   */
  renderAsButton?: boolean
}

/**
 * In-app link that must remain relative (e.g. /settings) and is authenticated
 * for the recipient at send time.
 */
export interface AuthLinkBlock {
  type: 'auth-link'
  id: string
  /** Relative in-app path (must start with /) */
  url: string
  label: string
  renderAsButton?: boolean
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

export type EmailBlock = TextBlock | LinkBlock | AuthLinkBlock | ImageBlock | PredefinedBlock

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
    templateKey: 'my-agents',
    label: 'My Agents',
    description: 'Agents created or owned by the user',
  },
  {
    templateKey: 'interacted-agents',
    label: 'Interacted Agents',
    description: 'Agents the user has recently interacted with',
  },
  {
    templateKey: 'survey-recommendations',
    label: 'Survey Recommendations',
    description: "Personalized survey recommendation links based on the recipient's survey responses.",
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
