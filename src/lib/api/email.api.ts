import {
	createMockEmail,
	deleteMockEmail,
	getMockEmailById,
	getMockEmails,
	setMockEmailAsDaily,
	updateMockEmail,
} from '@/data/email'
import type { EmailItem, EmailItemPayload, ImageUploadResult } from './email-types'
import { api } from './api'

const USE_MOCK = true
const MOCK_DELAY_MS = 300

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms))
}

export const EmailAPI = {
	list: async (): Promise<EmailItem[]> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS)
			return getMockEmails()
		}
		// return api.get<EmailItem[]>('/emails')
		return []
	},

	get: async (id: string): Promise<EmailItem | undefined> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS)
			return getMockEmailById(id)
		}
		// return api.get<EmailItem>(`/emails/${id}`)
		return undefined
	},

	create: async (payload: EmailItemPayload): Promise<EmailItem> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS)
			return createMockEmail(payload)
		}
		// return api.post<EmailItem>('/emails', payload)
		throw new Error('Not implemented')
	},

	update: async (id: string, payload: Partial<EmailItemPayload>): Promise<EmailItem | undefined> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS)
			return updateMockEmail(id, payload)
		}
		// return api.patch<EmailItem>(`/emails/${id}`, payload)
		return undefined
	},

	delete: async (id: string): Promise<void> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS)
			deleteMockEmail(id)
			return
		}
		// await api.delete(`/emails/${id}`)
	},

	sendTest: async (id: string): Promise<{ success: boolean }> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS * 2)
			const item = getMockEmailById(id)
			if (!item) throw new Error('Email not found')
			return { success: true }
		}
		// return api.post<{ success: boolean }>(`/emails/${id}/send-test`)
		throw new Error('Not implemented')
	},

	sendNow: async (id: string): Promise<EmailItem | undefined> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS * 2)
			return updateMockEmail(id, {} as Partial<EmailItemPayload>)
		}
		// return api.post<EmailItem>(`/emails/${id}/send-now`)
		return undefined
	},

	setAsDaily: async (id: string): Promise<EmailItem | undefined> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS)
			return setMockEmailAsDaily(id)
		}
		// return api.post<EmailItem>(`/emails/${id}/set-daily`)
		return undefined
	},

	/**
	 * Upload an image for email body blocks. Backend stores on S3 and returns the public URL.
	 */
	uploadEmailImage: async (file: File): Promise<ImageUploadResult> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS * 2)
			const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
			const url = `https://mock-s3.example.com/email-images/${Date.now()}-${safeName}`
			return { url, filename: file.name }
		}
		const formData = new FormData()
		formData.append('image', file)
		return api.post<ImageUploadResult>('/emails/images', formData)
	},
}
