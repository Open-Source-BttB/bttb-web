import Survey from '@/components/survey/Survey'
import { SurveyData } from '@/components/survey/types'
import { fetchSurveyData, userInfoFields } from '@/data/survey'

export default async function SurveyPage() {
  let surveyData: SurveyData

  try {
    surveyData = await fetchSurveyData()
  } catch (error) {
    console.error('Failed to load survey data:', error)
    // In a real app, you might want to handle this differently
    // For now, we'll throw to show an error
    throw new Error('Failed to load survey data')
  }

  return <Survey userInfoFields={userInfoFields} surveyData={surveyData} />
}
