import { AxiosError } from 'axios'
import { api } from './api'
import type { DuplicateEmailPayload, EmailItem, EmailItemPayload, ImageUploadResult } from './email-types'

export function getEmailApiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError) {
    const data = err.response?.data
    if (data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string') {
      return (data as { error: string }).error
    }
  }
  return fallback
}

export const EmailAPI = {
  list: async (): Promise<EmailItem[]> => {
    try {
      const data = await api.get<EmailItem[]>('/emails')
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Error listing emails:', error)
      throw error
    }
  },

  get: async (id: string): Promise<EmailItem | undefined> => {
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
    try {
      return await api.post<EmailItem>('/emails', payload)
    } catch (error) {
      console.error('Error creating email:', error)
      throw error
    }
  },

  duplicate: async (id: string, payload: DuplicateEmailPayload): Promise<EmailItem> => {
    try {
      return await api.post<EmailItem>(`/emails/${id}/duplicate`, payload)
    } catch (error) {
      console.error('Error duplicating email:', error)
      throw error
    }
  },

  update: async (id: string, payload: Partial<EmailItemPayload>): Promise<EmailItem | undefined> => {
    try {
      return await api.patch<EmailItem>(`/emails/${id}`, payload)
    } catch (error) {
      console.error('Error updating email:', error)
      throw error
    }
  },

  delete: async (id: string): Promise<void> => {
    try {
      await api.delete(`/emails/${id}`)
    } catch (error) {
      console.error('Error deleting email:', error)
      throw error
    }
  },

  sendTest: async (id: string): Promise<{ success: boolean }> => {
    try {
      return await api.post<{ success: true }>(`/emails/${id}/send-test`)
    } catch (error) {
      console.error('Error sending test email:', error)
      throw error
    }
  },

  sendNow: async (id: string): Promise<EmailItem | undefined> => {
    try {
      return await api.post<EmailItem>(`/emails/${id}/send-now`)
    } catch (error) {
      console.error('Error sending email now:', error)
      throw error
    }
  },

  preview: async (payload: EmailItemPayload): Promise<string> => {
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
