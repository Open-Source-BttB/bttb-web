import type { EmailItem, EmailItemPayload } from '@/lib/api/email-types'

let nextId = 100

function generateId(): string {
	return String(++nextId)
}

export const MOCK_EMAIL_ITEMS: EmailItem[] = [
	{
		id: '1',
		name: 'Welcome Series - Day 1',
		description: 'First welcome email sent to new users after signup',
		subject: 'Welcome to BTTB',
		recipients: { mode: 'all', emails: [] },
		blocks: [
			{ type: 'text', id: 'b1', content: 'Welcome to our community!' },
			{ type: 'image', id: 'b2', src: 'https://placehold.co/600x200', alt: 'Welcome banner' },
			{ type: 'predefined', id: 'b3', templateKey: 'ai-personalized-greeting' },
			{ type: 'link', id: 'b4', url: 'https://example.com/get-started', label: 'Get Started' },
		],
		schedule: {
			type: 'one-time',
			scheduledDate: '2026-04-15',
			scheduledTime: '09:00',
			scheduledTimezone: 'America/New_York',
		},
		isDailyEmail: false,
		status: 'scheduled',
		createdAt: '2026-04-01T10:00:00Z',
		updatedAt: '2026-04-02T14:30:00Z',
		createdBy: 'admin@example.com',
	},
	{
		id: '2',
		name: 'Daily Digest',
		description: 'Daily email with personalized content and workout reminders',
		subject: 'Your daily inspiration + recap',
		recipients: { mode: 'all', emails: [] },
		blocks: [
			{ type: 'predefined', id: 'b5', templateKey: 'daily-inspiration' },
			{ type: 'predefined', id: 'b6', templateKey: 'user-progress-summary' },
			{ type: 'predefined', id: 'b7', templateKey: 'workout-reminder' },
			{ type: 'text', id: 'b8', content: 'Have a blessed day!' },
		],
		schedule: { type: 'recurring', recurringDays: [1, 2, 3, 4, 5], recurringTime: '07:00', recurringTimezone: 'America/New_York' },
		isDailyEmail: true,
		status: 'active',
		createdAt: '2026-03-15T08:00:00Z',
		updatedAt: '2026-04-05T09:00:00Z',
		createdBy: 'admin@example.com',
	},
	{
		id: '3',
		name: 'Feature Announcement',
		description: undefined,
		subject: 'New feature is live',
		recipients: {
			mode: 'manual',
			emails: ['beta@example.com', 'tester@example.com', 'vip@example.com'],
		},
		blocks: [
			{ type: 'text', id: 'b9', content: 'We have exciting news to share!' },
			{ type: 'image', id: 'b10', src: 'https://placehold.co/600x300', alt: 'New feature', linkUrl: 'https://example.com/features' },
			{ type: 'predefined', id: 'b11', templateKey: 'recommended-content' },
		],
		schedule: { type: 'none' },
		isDailyEmail: false,
		status: 'draft',
		createdAt: '2026-04-06T16:00:00Z',
		updatedAt: '2026-04-07T11:00:00Z',
		createdBy: 'admin@example.com',
	},
	{
		id: '4',
		name: 'Weekly Recap',
		subject: 'Your weekly recap',
		recipients: { mode: 'all', emails: [] },
		blocks: [
			{ type: 'predefined', id: 'b12', templateKey: 'user-progress-summary' },
			{ type: 'predefined', id: 'b13', templateKey: 'recommended-content' },
			{ type: 'link', id: 'b14', url: 'https://example.com/recap', label: 'View Full Recap' },
		],
		schedule: { type: 'recurring', recurringDays: [0], recurringTime: '10:00', recurringTimezone: 'UTC' },
		isDailyEmail: false,
		status: 'active',
		createdAt: '2026-03-20T12:00:00Z',
		updatedAt: '2026-04-01T12:00:00Z',
		createdBy: 'admin@example.com',
	},
]

let mockStore = [...MOCK_EMAIL_ITEMS]

export function getMockEmails(): EmailItem[] {
	return [...mockStore]
}

export function getMockEmailById(id: string): EmailItem | undefined {
	return mockStore.find((e) => e.id === id)
}

export function createMockEmail(payload: EmailItemPayload): EmailItem {
	const now = new Date().toISOString()
	const item: EmailItem = {
		id: generateId(),
		...payload,
		status: 'draft',
		createdAt: now,
		updatedAt: now,
		createdBy: 'current-admin@example.com',
	}
	mockStore = [item, ...mockStore]
	return item
}

export function updateMockEmail(id: string, payload: Partial<EmailItemPayload>): EmailItem | undefined {
	const idx = mockStore.findIndex((e) => e.id === id)
	if (idx === -1) return undefined

	const now = new Date().toISOString()
	const updated: EmailItem = {
		...mockStore[idx],
		...payload,
		updatedAt: now,
	}

	if (payload.isDailyEmail) {
		mockStore = mockStore.map((e) => {
			if (e.id === id) return updated
			if (e.isDailyEmail) return { ...e, isDailyEmail: false, status: 'draft' as const, updatedAt: now }
			return e
		})
	} else {
		mockStore = mockStore.map((e) => (e.id === id ? updated : e))
	}

	return updated
}

export function deleteMockEmail(id: string): boolean {
	const before = mockStore.length
	mockStore = mockStore.filter((e) => e.id !== id)
	return mockStore.length < before
}

export function setMockEmailAsDaily(id: string): EmailItem | undefined {
	mockStore = mockStore.map((e) => ({
		...e,
		isDailyEmail: e.id === id,
		status: e.id === id ? 'active' as const : (e.isDailyEmail ? 'draft' as const : e.status),
		updatedAt: e.id === id || e.isDailyEmail ? new Date().toISOString() : e.updatedAt,
	}))
	return mockStore.find((e) => e.id === id)
}

export function resetMockStore(): void {
	mockStore = [...MOCK_EMAIL_ITEMS]
	nextId = 100
}
