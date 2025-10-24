import { ChatMode } from '../chat/types'

export enum Sex {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export interface User {
  id: string
  email: string
  first_name?: string
  last_name?: string
  age?: number
  sex?: Sex
  created_at?: string
  updated_at?: string
  role: UserRole
  preferences?: UserPreferences
}

export interface UserRole {
  is_admin: boolean
}

export interface UserPreferences {
  theme?: string
  language?: string
  timezone?: string
  chat_mode?: ChatMode
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading?: boolean
  error?: string | null
  unauthorized: boolean
  isAdmin: boolean
}
