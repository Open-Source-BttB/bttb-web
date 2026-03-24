import { Sex, User, UserPreference } from '@/auth/types'
import { api } from './api'

export interface UpdateProfileRequest {
  first_name: string | null
  last_name: string | null
  age: number | null
  sex: Sex | null
}

export const UserAPI = {
  /**
   * Update user profile
   */
  updateMyProfile: async (data: UpdateProfileRequest): Promise<User | null> => {
    try {
      const body: UpdateProfileRequest = {
        first_name: data.first_name,
        last_name: data.last_name,
        age: data.age,
        sex: data.sex,
      }
      const response = await api.patch<User>(`/user/me`, body)
      return response
    } catch (error) {
      console.error('Error updating user profile:', error)
      throw error
    }
  },

  listUserPreferences: async (): Promise<UserPreference[]> => {
    try {
      const response = await api.get<UserPreference[]>(`/user/preferences`)
      return response
    } catch (error) {
      console.error('Error listing user preferences:', error)
      return []
    }
  },

  getUserPreference: async (key: string): Promise<UserPreference | null> => {
    try {
      const response = await api.get<UserPreference>(`/user/preferences/${key}`)
      return response ?? null
    } catch (error) {
      console.error('Error getting user preference:', error)
      throw error
    }
  },

  upsertUserPreference: async (key: string, value: unknown): Promise<UserPreference | null> => {
    try {
      const response = await api.put<UserPreference>(`/user/preferences/${key}`, { value })
      return response
    } catch (error) {
      console.error('Error upserting user preference:', error)
      throw error
    }
  },

  bulkUpsertUserPreferences: async (preferences: UserPreference[]): Promise<UserPreference[] | null> => {
    try {
      const response = await api.put<UserPreference[]>(`/user/preferences`, preferences)
      return response
    } catch (error) {
      console.error('Error bulk upserting user preferences:', error)
      throw error
    }
  },

  deleteUserPreference: async (key: string): Promise<boolean> => {
    try {
      await api.delete(`/user/preferences/${key}`)
      return true
    } catch (error) {
      console.error('Error deleting user preference:', error)
      return false
    }
  },
}
