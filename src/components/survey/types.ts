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

export type SurveyQuestionOption = {
  id: number
  orderIndex: number
  text: string
}

export type SurveyQuestion = {
  id: number
  orderIndex: number
  type: SurveyQuestionType
  text: string
  options: SurveyQuestionOption[]
  required: boolean
}

export type SurveyData = {
  title: string
  description: string
  questions: SurveyQuestion[]
  completionMessage?: {
    title: string
    message: string
    ctaText: string
  }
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
