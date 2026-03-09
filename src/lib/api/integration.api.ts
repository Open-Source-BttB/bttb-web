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

/** Survey item returned by verify credentials (id + title). Backend may return id as string or number. */
export interface SurveyMonkeyVerifySurvey {
  id: string | number
  title: string
}

/** Credential returned by verify and by GET agent-survey. */
export interface SurveyMonkeyCredential {
  id: string
  name?: string
  /** Masked token when returned by GET (e.g. "5-ru***...rnXW"); never the raw secret. */
  access_token?: string
  [key: string]: unknown
}

/** Survey list item returned by GET agent-survey (surveys array). */
export interface SurveyMonkeySurveyListItem {
  survey_id: string
  survey_name: string
  modified_at?: string
  created_at?: string
  updated_at?: string
}

export interface SurveyMonkeyAgentSurvey {
  agent_id: string
  survey_id: string | null
  credential_id: string | null
  /** True when credential exists and is verified (has last_verified_at, no last_verify_error). */
  credential_verified: boolean
  meta: {
    note?: string
    button_label?: string
  } | null
  /** Full list of surveys from DB (for dropdown). */
  surveys: SurveyMonkeySurveyListItem[]
  credential?: SurveyMonkeyCredential | null
  created_at?: string
  updated_at?: string
}

export interface SurveyMonkeyVerifyResponse {
  credential: SurveyMonkeyCredential
  surveys: SurveyMonkeyVerifySurvey[]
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

  /**
   * Verify Survey Monkey access token and get credential + surveys.
   * Use when user enters token and clicks Verify or Refresh.
   */
  verifySurveyMonkeyCredentials: async (params: {
    agent_id: string
    access_token: string
    name?: string
    api_base_url?: string
    credential_id?: string
  }): Promise<SurveyMonkeyVerifyResponse> => {
    const data = await api.post<SurveyMonkeyVerifyResponse>('/integrations/survey-monkey/credentials/verify', params)
    return data
  },

  /**
   * Get Survey Monkey agent-survey link for an agent.
   * @param refresh - When true, appends ?refresh=true so the backend refreshes the surveys list from Survey Monkey.
   */
  getSurveyMonkeyAgentSurvey: async (
    agentId: string,
    options?: { refresh?: boolean }
  ): Promise<SurveyMonkeyAgentSurvey | null> => {
    try {
      const url = `/integrations/survey-monkey/agent-survey/${agentId}` + (options?.refresh ? '?refresh=true' : '')
      const data = await api.get<SurveyMonkeyAgentSurvey | null>(url)
      return data ?? null
    } catch (error) {
      throw error
    }
  },

  /** Create or update Survey Monkey agent-survey link. */
  saveSurveyMonkeyAgentSurvey: async (
    agentId: string,
    payload: {
      credential_id: string
      survey_id: string
      meta?: { note?: string; button_label?: string }
    }
  ): Promise<SurveyMonkeyAgentSurvey> => {
    const data = await api.post<SurveyMonkeyAgentSurvey>(`/integrations/survey-monkey/agent-survey/${agentId}`, payload)
    return data
  },

  /** Remove Survey Monkey agent-survey association. */
  deleteSurveyMonkeyAgentSurvey: async (agentId: string): Promise<void> => {
    await api.delete(`/integrations/survey-monkey/agent-survey/${agentId}`)
  },
}
