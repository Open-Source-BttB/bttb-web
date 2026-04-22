import { api } from './api'
import type { EmailList } from './email-types'

export interface EmailListCreateBody {
  name: string
  description?: string
}

export interface EmailListPatchBody {
  name?: string
  description?: string | null
}

export const EmailListsAPI = {
  list: async (): Promise<EmailList[]> => {
    try {
      const data = await api.get<EmailList[]>('/email-lists')
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Error listing email lists:', error)
      throw error
    }
  },

  get: async (id: string): Promise<EmailList> => {
    try {
      return await api.get<EmailList>(`/email-lists/${id}`)
    } catch (error) {
      console.error('Error getting email list:', error)
      throw error
    }
  },

  create: async (body: EmailListCreateBody): Promise<EmailList> => {
    try {
      return await api.post<EmailList>('/email-lists', body)
    } catch (error) {
      console.error('Error creating email list:', error)
      throw error
    }
  },

  update: async (id: string, body: EmailListPatchBody): Promise<EmailList> => {
    try {
      return await api.patch<EmailList>(`/email-lists/${id}`, body)
    } catch (error) {
      console.error('Error updating email list:', error)
      throw error
    }
  },

  delete: async (id: string): Promise<void> => {
    try {
      await api.delete(`/email-lists/${id}`)
    } catch (error) {
      console.error('Error deleting email list:', error)
      throw error
    }
  },

  getAddresses: async (
    id: string,
    params?: { limit?: number; offset?: number }
  ): Promise<string[]> => {
    try {
      const data = await api.get<string[]>(`/email-lists/${id}/addresses`, { params })
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Error getting email list addresses:', error)
      throw error
    }
  },

  addAddresses: async (
    id: string,
    addresses: string[]
  ): Promise<{ added: number; skipped: number }> => {
    try {
      return await api.post<{ added: number; skipped: number }>(
        `/email-lists/${id}/addresses`,
        { addresses }
      )
    } catch (error) {
      console.error('Error adding email list addresses:', error)
      throw error
    }
  },

  deleteAddress: async (id: string, address: string): Promise<void> => {
    const encoded = encodeURIComponent(address)
    try {
      await api.delete(`/email-lists/${id}/addresses/${encoded}`)
    } catch (error) {
      console.error('Error deleting email list address:', error)
      throw error
    }
  },
}
