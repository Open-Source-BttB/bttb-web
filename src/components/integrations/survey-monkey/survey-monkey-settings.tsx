'use client'

import {
  IntegrationAPI,
  SurveyMonkeyOrganization,
  SurveyMonkeySurvey,
} from '@/lib/api/integration.api'
import { useCallback, useEffect, useState } from 'react'
import { OrganizationSection } from './organization-section'
import { SurveysSection } from './surveys-section'

export function SurveyMonkeySettings() {
  const [orgData, setOrgData] = useState<SurveyMonkeyOrganization | null>(null)
  const [orgLoading, setOrgLoading] = useState(true)
  const [orgError, setOrgError] = useState<string | null>(null)

  const [surveys, setSurveys] = useState<SurveyMonkeySurvey[]>([])
  const [surveysLoading, setSurveysLoading] = useState(true)
  const [surveysRefreshing, setSurveysRefreshing] = useState(false)
  const [surveysError, setSurveysError] = useState<string | null>(null)

  const loadOrganization = useCallback(async () => {
    setOrgLoading(true)
    setOrgError(null)
    try {
      const data = await IntegrationAPI.getSurveyMonkeyOrganization()
      setOrgData(data)
    } catch (e) {
      setOrgError(e instanceof Error ? e.message : 'Failed to load organization')
    } finally {
      setOrgLoading(false)
    }
  }, [])

  const loadSurveys = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setSurveysRefreshing(true)
    } else {
      setSurveysLoading(true)
    }
    setSurveysError(null)
    try {
      const data = await IntegrationAPI.getSurveyMonkeySurveys(isRefresh)
      setSurveys(data)
    } catch (e) {
      setSurveysError(e instanceof Error ? e.message : 'Failed to load surveys')
    } finally {
      setSurveysLoading(false)
      setSurveysRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadOrganization()
  }, [loadOrganization])

  useEffect(() => {
    loadSurveys()
  }, [loadSurveys])

  return (
    <div className="space-y-8">
      <OrganizationSection data={orgData} loading={orgLoading} error={orgError} />
      <SurveysSection
        surveys={surveys}
        loading={surveysLoading}
        refreshing={surveysRefreshing}
        error={surveysError}
        onRefresh={() => loadSurveys(true)}
      />
    </div>
  )
}
