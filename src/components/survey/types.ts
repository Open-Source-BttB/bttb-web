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
  selected?: boolean
}

export type SurveyAnswer = {
  option_ids: number[]
}

export type SurveyQuestionWithAnswer = {
  id: number
  survey_id: string
  order_index: number
  type: SurveyQuestionType
  question: string
  required: boolean
  options: SurveyQuestionOption[]
  answer?: SurveyAnswer
}

export type SurveyTaken = {
  id: string
  user_id: string
  survey_id: string
  started_at: string
  completed_at?: string | null
  last_answered_question_id?: number | null
  created_at: string
  updated_at: string
}

export type SurveyWithAnswers = {
  survey: {
    id: string
    name: string
    description?: string
    created_at: string
    updated_at: string
  }
  survey_taken: SurveyTaken
  questions: SurveyQuestionWithAnswer[]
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
