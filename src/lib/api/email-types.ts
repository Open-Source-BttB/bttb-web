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

/**
 * Link that can either be an absolute external URL (default) or an authenticated
 * in-app relative path when `auth === true`.
 */
export interface LinkBlock {
  type: 'link'
  id: string
  /**
   * When true, `url` must be a relative in-app path (must start with /) and is
   * authenticated for the recipient at send time.
   */
  auth?: boolean
  /** Absolute URL (https://...) or relative path when `auth === true` */
  url: string
  label: string
  /**
   * When true, the backend should render this as a CTA button. When false or
   * omitted, render as an inline text link.
   */
  renderAsButton?: boolean
}

export interface ImageBlock {
  type: 'image'
  id: string
  src: string
  alt?: string
  /**
   * When true, `linkUrl` must be a relative in-app path (must start with /) and
   * is authenticated for the recipient at send time.
   */
  auth?: boolean
  linkUrl?: string
}

export interface PredefinedBlock {
  type: 'predefined'
  id: string
  templateKey: string
  /**
   * Optional per-email-instance system prompt override for AI-backed predefined
   * blocks. Only meaningful when the backend renderer uses an LLM.
   */
  aiSystemPrompt?: string
  /**
   * When true, the backend should consider user memories alongside the prompt
   * to produce a more personalized result (AI blocks only).
   */
  aiUseMemories?: boolean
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

export interface DuplicateEmailPayload {
  name: string
}

export interface PredefinedBlockTemplate {
  templateKey: string
  label: string
  description: string
  usesAi: boolean
}

export const PREDEFINED_BLOCK_TEMPLATES: PredefinedBlockTemplate[] = [
  {
    templateKey: 'ai-personalized-greeting',
    label: 'AI Personalized Greeting',
    description: 'AI-generated greeting from user memories',
    usesAi: true,
  },
  {
    templateKey: 'user-progress-summary',
    label: 'User Progress Summary',
    description: 'Recent activity and milestones',
    usesAi: false,
  },
  {
    templateKey: 'my-agents',
    label: 'My Agents',
    description: 'Agents created or owned by the user',
    usesAi: false,
  },
  {
    templateKey: 'interacted-agents',
    label: 'Interacted Agents',
    description: 'Agents the user has recently interacted with',
    usesAi: false,
  },
  {
    templateKey: 'survey-recommendations',
    label: 'Survey Recommendations',
    description: "Personalized survey recommendation links based on the recipient's survey responses.",
    usesAi: false,
  },
  {
    templateKey: 'recommended-content',
    label: 'Recommended Content',
    description: 'AI-curated content suggestions',
    usesAi: true,
  },
  {
    templateKey: 'daily-inspiration',
    label: 'Daily Inspiration',
    description: 'Personalized motivational message',
    usesAi: true,
  },
  {
    templateKey: 'workout-reminder',
    label: 'Workout Reminder',
    description: 'Personalized workout suggestion',
    usesAi: true,
  },
]
