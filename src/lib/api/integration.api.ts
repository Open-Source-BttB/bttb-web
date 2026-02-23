import { api } from './api'

export interface SurveyMonkeyOrganization {
  id: number
  organization: string
  app_name: string
  client_id: string
  api_base_url: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface SurveyMonkeySurvey {
  id: number
  survey_id: string
  survey_name: string
  modified_at: string
  created_at: string
  updated_at: string
}

export interface SurveyMonkeyAgentSurvey {
  agent_id: string
  survey_id: string
  meta: {
    note?: string
    button_label?: string
  }
  created_at: string
  updated_at: string
}

export const IntegrationAPI = {
  /** Get Survey Monkey organization config (read-only). */
  getSurveyMonkeyOrganization: async (): Promise<SurveyMonkeyOrganization> => {
    try {
      const data = await api.get<SurveyMonkeyOrganization>('/integrations/survey-monkey/organization')
      return data
    } catch (error) {
      throw error
    }
  },

  /**
   * Get Survey Monkey surveys list.
   * @param refresh - When true, appends ?refresh=true so the backend fetches fresh data from Survey Monkey. Default false (load from DB).
   */
  getSurveyMonkeySurveys: async (refresh = false): Promise<SurveyMonkeySurvey[]> => {
    try {
      const url = '/integrations/survey-monkey/surveys' + (refresh ? '?refresh=true' : '')
      const data = await api.get<SurveyMonkeySurvey[]>(url)
      return Array.isArray(data) ? data : []
    } catch (error) {
      throw error
    }
  },

  /** Get Survey Monkey agent-survey link for an agent. */
  getSurveyMonkeyAgentSurvey: async (agentId: string): Promise<SurveyMonkeyAgentSurvey | null> => {
    try {
      const data = await api.get<SurveyMonkeyAgentSurvey | null>(
        `/integrations/survey-monkey/agent-survey/${agentId}`
      )
      return data ?? null
    } catch (error) {
      throw error
    }
  },

  /** Create or update Survey Monkey agent-survey link. */
  saveSurveyMonkeyAgentSurvey: async (
    agentId: string,
    payload: { survey_id: string; meta?: { note?: string; button_label?: string } }
  ): Promise<SurveyMonkeyAgentSurvey> => {
    const data = await api.post<SurveyMonkeyAgentSurvey>(
      `/integrations/survey-monkey/agent-survey/${agentId}`,
      payload
    )
    return data
  },

  /** Remove Survey Monkey agent-survey association. */
  deleteSurveyMonkeyAgentSurvey: async (agentId: string): Promise<void> => {
    await api.delete(`/integrations/survey-monkey/agent-survey/${agentId}`)
  },
}
