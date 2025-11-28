import { SessionRestore } from '@/components/auth'
import { RetryButton } from '@/components/RetryButton'
import SurveySkeleton from '@/components/skeletons/survey-skeleton'
import SurveyReviewComponent from '@/components/survey/survey-review-component'
import { SurveyWithAnswers } from '@/components/survey/types'
import { SurveyAPI } from '@/lib/api/survey.api'
import { AxiosError } from 'axios'
import { Suspense } from 'react'

interface SurveyReviewPageProps {
  searchParams?: Promise<{
    alias?: string
    id?: string
  }>
}

export default async function SurveyReviewPage(props: SurveyReviewPageProps) {
  const searchParams = await props.searchParams
  let surveyData: SurveyWithAnswers | null = null
  let unauthorized = false

  const alias = searchParams?.alias
  const id = searchParams?.id

  try {
    if (alias) {
      surveyData = await SurveyAPI.getSurveyWithAnswers(alias, true)
    } else if (id) {
      surveyData = await SurveyAPI.getSurveyWithAnswers(id, false)
    } else {
      throw new Error('Missing required query: provide alias or id')
    }
  } catch (error) {
    if ((error as AxiosError)?.response?.status === 401) {
      unauthorized = true
    } else {
      return <RetryButton message={error instanceof Error ? error.message : 'Failed to load survey'} />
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
      <SurveyReviewComponent surveyData={surveyData} />
    </Suspense>
  )
}
