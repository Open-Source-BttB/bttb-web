import { AuthState, User } from '@/auth/types'
import { userData } from '@/data/user'
import { AxiosError } from 'axios'
import { cache } from 'react'
import { api } from './api'

export interface MagicLinkResponse {
  success: boolean
  message: string
}

export interface UpdateProfileRequest {
  first_name: string | null
  last_name: string | null
}

// Singleton for session restoration
let refreshPromise: Promise<boolean> | null = null
let isRefreshing = false

export const AuthAPI = {
  /**
   * Request a magic link for authentication
   */
  requestMagicLink: async (email: string): Promise<MagicLinkResponse> => {
    try {
      await api.post('/auth/request-magic-link', { email })
      return {
        success: true,
        message: 'Magic link sent to email',
      }
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'An unexpected error occurred',
      }
    }
  },

  /**
   * Get user data from backend
   */
  getUser: async (): Promise<User | null> => {
    try {
      const response = await api.get<User>('/user')
      return response
    } catch (error) {
      return null
    }
  },

  getAuthState: cache(async (): Promise<AuthState> => {
    try {
      // const user = await api.get<User>('/user');
      const user = await new Promise<User>((resolve) => setTimeout(() => resolve(userData as User), 500))

      return {
        user,
        isAuthenticated: !!user,
        unauthorized: false,
        isAdmin: user?.role.is_admin ?? false,
      }
    } catch (error) {
      console.error('Error fetching user:', error)
      if ((error as AxiosError)?.response?.status === 401) {
        return {
          user: null,
          isAuthenticated: false,
          unauthorized: true,
          isAdmin: false,
        }
      }
      return {
        user: null,
        isAuthenticated: false,
        unauthorized: false,
        isAdmin: false,
      }
    }
  }),

  /**
   * Update user profile
   */
  updateProfile: async (user: User, data: UpdateProfileRequest): Promise<User | null> => {
    try {
      const response = await api.patch<User>(`/users/${user.id}`, data)
      return response
    } catch (error) {
      return null
    }
  },

  /**
   * Refresh the authentication token
   * Uses a singleton promise to ensure only one refresh request is made at a time
   */
  refreshToken: async (): Promise<boolean> => {
    // If already refreshing, return the existing promise
    if (refreshPromise) {
      return refreshPromise
    }

    // If we recently refreshed successfully, no need to try again
    if (isRefreshing) {
      return true
    }

    try {
      isRefreshing = true
      refreshPromise = api
        .post('/auth/refresh')
        .then(() => true)
        .catch((error) => {
          console.error('Error refreshing token:', error)
          return false
        })
        .finally(() => {
          refreshPromise = null
          // Keep isRefreshing true for 2 seconds to prevent rapid re-attempts
          setTimeout(() => {
            isRefreshing = false
          }, 2000)
        })

      return refreshPromise
    } catch (error) {
      console.error('Error in refresh token process:', error)
      return false
    }
  },

  /**
   * Logout the user and invalidate their session
   */
  logout: async (): Promise<boolean> => {
    try {
      await api.post('/auth/logout')
      return true
    } catch (error) {
      console.error('Error during logout:', error)
      return false
    }
  },
}
