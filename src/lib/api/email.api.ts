import {
	createMockEmail,
	deleteMockEmail,
	getMockEmailById,
	getMockEmails,
	updateMockEmail,
} from '@/data/email'
import type { EmailItem, EmailItemPayload, ImageUploadResult } from './email-types'
import { PREDEFINED_BLOCK_TEMPLATES } from './email-types'
import { api } from './api'
import { AxiosError } from 'axios'

/**
 * Set NEXT_PUBLIC_USE_MOCK_EMAILS=true to use in-memory fixtures (no backend).
 */
const USE_MOCK =
	typeof process !== 'undefined' &&
	process.env.NEXT_PUBLIC_USE_MOCK_EMAILS === 'true'

const MOCK_DELAY_MS = 300

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms))
}

export function getEmailApiErrorMessage(err: unknown, fallback: string): string {
	if (err instanceof AxiosError) {
		const data = err.response?.data
		if (
			data &&
			typeof data === 'object' &&
			'error' in data &&
			typeof (data as { error: unknown }).error === 'string'
		) {
			return (data as { error: string }).error
		}
	}
	return fallback
}

function generateMockPreviewHtml(payload: EmailItemPayload): string {
	const blocksHtml = payload.blocks.map((block) => {
		switch (block.type) {
			case 'text':
				return `<div style="margin-bottom:16px;font-size:15px;line-height:1.6;color:#334155;">${block.content.replace(/\n/g, '<br/>')}</div>`
			case 'link':
				return `<div style="margin-bottom:16px;text-align:center;"><a href="${block.url}" style="display:inline-block;padding:10px 24px;background-color:#4f46e5;color:white;text-decoration:none;border-radius:6px;font-weight:500;">${block.label}</a></div>`
			case 'image': {
				const img = `<img src="${block.src}" alt="${block.alt ?? ''}" style="max-width:100%;height:auto;border-radius:8px;" />`
				return block.linkUrl
					? `<div style="margin-bottom:16px;text-align:center;"><a href="${block.linkUrl}">${img}</a></div>`
					: `<div style="margin-bottom:16px;text-align:center;">${img}</div>`
			}
			case 'predefined': {
				const tpl = PREDEFINED_BLOCK_TEMPLATES.find((t) => t.templateKey === block.templateKey)
				const label = tpl?.label ?? block.templateKey
				const desc = tpl?.description ?? ''
				return `<div style="margin-bottom:16px;padding:16px;border:1px dashed #94a3b8;border-radius:8px;background:#f8fafc;"><strong style="color:#4f46e5;">[${label}]</strong><br/><span style="font-size:13px;color:#64748b;">${desc}</span></div>`
			}
			default:
				return ''
		}
	}).join('')

	return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<div style="max-width:600px;margin:0 auto;padding:24px 18px;">
  <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 3px rgba(0,0,0,0.06);">
    ${blocksHtml || '<p style="color:#94a3b8;font-style:italic;">No content blocks yet.</p>'}
  </div>
  <p style="text-align:center;margin-top:24px;font-size:12px;color:#94a3b8;">This is a preview. Predefined blocks will be personalized per recipient.</p>
</div>
</body>
</html>`
}

export const EmailAPI = {
	list: async (): Promise<EmailItem[]> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS)
			return getMockEmails()
		}
		try {
			const data = await api.get<EmailItem[]>('/emails')
			return Array.isArray(data) ? data : []
		} catch (error) {
			console.error('Error listing emails:', error)
			throw error
		}
	},

	get: async (id: string): Promise<EmailItem | undefined> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS)
			return getMockEmailById(id)
		}
		try {
			return await api.get<EmailItem>(`/emails/${id}`)
		} catch (error) {
			if (error instanceof AxiosError && error.response?.status === 404) {
				return undefined
			}
			console.error('Error getting email:', error)
			throw error
		}
	},

	create: async (payload: EmailItemPayload): Promise<EmailItem> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS)
			return createMockEmail(payload)
		}
		try {
			return await api.post<EmailItem>('/emails', payload)
		} catch (error) {
			console.error('Error creating email:', error)
			throw error
		}
	},

	update: async (
		id: string,
		payload: Partial<EmailItemPayload>
	): Promise<EmailItem | undefined> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS)
			return updateMockEmail(id, payload)
		}
		try {
			return await api.patch<EmailItem>(`/emails/${id}`, payload)
		} catch (error) {
			console.error('Error updating email:', error)
			throw error
		}
	},

	delete: async (id: string): Promise<void> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS)
			deleteMockEmail(id)
			return
		}
		try {
			await api.delete(`/emails/${id}`)
		} catch (error) {
			console.error('Error deleting email:', error)
			throw error
		}
	},

	sendTest: async (id: string): Promise<{ success: boolean }> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS * 2)
			const item = getMockEmailById(id)
			if (!item) throw new Error('Email not found')
			return { success: true }
		}
		try {
			return await api.post<{ success: true }>(`/emails/${id}/send-test`)
		} catch (error) {
			console.error('Error sending test email:', error)
			throw error
		}
	},

	sendNow: async (id: string): Promise<EmailItem | undefined> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS * 2)
			return updateMockEmail(id, {} as Partial<EmailItemPayload>)
		}
		try {
			return await api.post<EmailItem>(`/emails/${id}/send-now`)
		} catch (error) {
			console.error('Error sending email now:', error)
			throw error
		}
	},

	preview: async (payload: EmailItemPayload): Promise<string> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS * 2)
			return generateMockPreviewHtml(payload)
		}
		try {
			return await api.postText('/emails/preview', payload)
		} catch (error) {
			console.error('Error generating email preview:', error)
			throw error
		}
	},

	/**
	 * Upload an image for email body blocks. Backend stores on S3 and returns
	 * the public URL. Max 5 MB; 413 if too large.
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
		try {
			return await api.post<ImageUploadResult>('/emails/images', formData)
		} catch (error) {
			console.error('Error uploading email image:', error)
			throw error
		}
	},
}
