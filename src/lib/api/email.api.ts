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

const USE_MOCK = true
const MOCK_DELAY_MS = 300

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms))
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
<div style="max-width:600px;margin:0 auto;padding:32px 24px;">
  <div style="background:white;border-radius:12px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.06);">
    <h1 style="margin:0 0 24px;font-size:22px;color:#0f172a;">${payload.name}</h1>
    ${payload.description ? `<p style="margin:0 0 24px;font-size:14px;color:#64748b;">${payload.description}</p>` : ''}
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

	preview: async (payload: EmailItemPayload): Promise<string> => {
		if (USE_MOCK) {
			await delay(MOCK_DELAY_MS * 2)
			return generateMockPreviewHtml(payload)
		}
		// return api.post<string>('/emails/preview', payload)
		throw new Error('Not implemented')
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
