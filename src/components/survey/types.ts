import { User } from '../auth/types'

export enum SurveyQuestionType {
  SINGLE_CHOICE = 'single_choice',
  MULTI_CHOICE = 'multi_choice',
  TEXT = 'text',
  NUMBER = 'number',
  DATE = 'date',
  TIME = 'time',
  DATETIME = 'datetime',
  BOOLEAN = 'boolean',
}

export type Survey = {
  id: string
  name: string
  description?: string
  questions: SurveyQuestion[]
}

export type SurveyQuestion = {
  id: number
  survey_id: string
  order_index: number
  type: SurveyQuestionType
  question: string
  required: boolean
  options: SurveyQuestionOption[]
}

export type SurveyQuestionOption = {
  id: number
  order_index: number
  option: string
}

export enum FieldType {
  TEXT = 'text',
  NUMBER = 'number',
  RADIO = 'radio',
}

export type UserInfoField = {
  name: keyof User
  label: string
  type: FieldType
  required: boolean
  options?: string[]
}
