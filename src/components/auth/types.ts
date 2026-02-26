import { UserRole as UserRoleType, hasMinRole } from '@/lib/utils/access-control'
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
  role?: UserRoleType
  plevel?: number | null
  plevel_computed_at?: string | null
  preferences?: UserPreference[]
  acquisition_source?: string | null
}

export interface UserPreference {
  key: string
  value: unknown
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading?: boolean
  error?: string | null
  unauthorized: boolean
  isAdmin: boolean
}

export type HasMinRoleFn = (minRole: UserRoleType) => boolean
