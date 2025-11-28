import { SessionRestore } from '@/components/auth'
import { RetryButton } from '@/components/RetryButton'
import SurveyComponent, { userInfoFields } from '@/components/survey/survey-component'
import { Survey } from '@/components/survey/types'

import SurveySkeleton from '@/components/skeletons/survey-skeleton'
import { SurveyAPI } from '@/lib/api/survey.api'
import { AxiosError } from 'axios'
import { Suspense } from 'react'

interface SurveyPageProps {
  searchParams?: Promise<{
    alias?: string
    id?: string
  }>
}

export default async function SurveyPage(props: SurveyPageProps) {
  const searchParams = await props.searchParams
  let surveyData: Survey | null = null
  let unauthorized = false

  const alias = searchParams?.alias
  const id = searchParams?.id

  try {
    if (alias) {
      surveyData = await SurveyAPI.getFullSurvey(alias, true)
    } else if (id) {
      surveyData = await SurveyAPI.getFullSurvey(id, false)
    } else {
      throw new Error('Missing required query: provide alias or id')
    }
  } catch (error) {
    if ((error as AxiosError)?.response?.status === 401) {
      unauthorized = true
    } else {
      return <RetryButton message={error instanceof Error ? error.message : 'Failed to load messages'} />
    }
  }

  if (unauthorized) {
    return (
      <>
        <SurveySkeleton />
        <SessionRestore />
      </>
    )
  }

  if (!surveyData) {
    return <div className="text-center text-slate-500 dark:text-slate-400">No survey found</div>
  }

  return (
    <Suspense fallback={<SurveySkeleton />}>
      <SurveyComponent userInfoFields={userInfoFields} surveyData={surveyData} />
    </Suspense>
  )
}
