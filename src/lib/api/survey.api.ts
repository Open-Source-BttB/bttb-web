import { Survey, SurveyWithAnswers } from '@/components/survey/types'
import { api } from './api'

export const SurveyAPI = {
  getFullSurvey: async (surveyId: string, isAlias: boolean = false): Promise<Survey> => {
    let path = `/surveys/${surveyId}/full`
    if (isAlias) {
      path += `?is_alias=true`
    }
    try {
      const response = await api.get<Survey>(path)
      console.log('survey', response)
      return response
    } catch (error) {
      console.error('Error getting full survey:', {
        surveyId,
        error,
      })
      throw error
    }
  },

  getSurveyWithAnswers: async (surveyId: string, isAlias: boolean = false): Promise<SurveyWithAnswers> => {
    let path = `/surveys/${surveyId}/with-answers`
    if (isAlias) {
      path += `?is_alias=true`
    }
    try {
      const response = await api.get<SurveyWithAnswers>(path)
      return response
    } catch (error) {
      console.error('Error getting survey with answers:', {
        surveyId,
        isAlias,
        error,
      })
      throw error
    }
  },

  startSurvey: async (surveyId: string): Promise<string> => {
    try {
      const res = await api.post<any>('/surveys/start', { survey_id: surveyId })
      // Accept flexible shapes from backend
      const id: string | undefined = res?.survey_taken_id || res?.id || res?.data?.survey_taken_id
      if (!id) {
        throw new Error('Invalid start survey response: missing survey_taken_id')
      }
      return id
    } catch (error) {
      console.error('Error starting survey:', { surveyId, error })
      throw error
    }
  },

  submitAnswer: async (data: {
    survey_taken_id: string
    question_id: number
    option_ids: number[]
    answer_text?: string | null
  }): Promise<void> => {
    try {
      await api.post('/surveys/answer', data)
    } catch (error) {
      console.error('Error submitting survey answer:', {
        surveyTakenId: data.survey_taken_id,
        questionId: data.question_id,
        optionIds: data.option_ids,
        error,
      })
      throw error
    }
  },
}
