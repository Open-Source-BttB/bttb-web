import { Sex } from '@/components/auth/types'
import { FieldType, SurveyData, SurveyQuestionType, UserInfoField } from '@/components/survey/types'

export const userInfoFields: UserInfoField[] = [
  {
    name: 'first_name',
    label: 'First Name',
    type: FieldType.TEXT,
    required: true,
  },
  {
    name: 'last_name',
    label: 'Last Name',
    type: FieldType.TEXT,
    required: true,
  },
  {
    name: 'age',
    label: 'Age',
    type: FieldType.NUMBER,
    required: true,
  },
  {
    name: 'sex',
    label: 'Sex',
    type: FieldType.RADIO,
    required: true,
    options: [Sex.MALE, Sex.FEMALE, Sex.OTHER],
  },
]

export const surveyData: SurveyData = {
  title: 'Tell us about yourself',
  description: 'This helps us personalize your spiritual journey',

  questions: [
    {
      id: 1,
      orderIndex: 1,
      type: SurveyQuestionType.SINGLE_CHOICE,
      text: 'What is your primary spiritual goal?',
      options: [
        { id: 1, orderIndex: 1, text: 'Inner peace and mindfulness' },
        { id: 2, orderIndex: 2, text: 'Personal growth and self-discovery' },
        { id: 3, orderIndex: 3, text: 'Connecting with a higher power' },
        { id: 4, orderIndex: 4, text: 'Building stronger relationships' },
        { id: 5, orderIndex: 5, text: 'Finding purpose and meaning' },
      ],
      required: true,
    },
    {
      id: 2,
      orderIndex: 2,
      type: SurveyQuestionType.SINGLE_CHOICE,
      text: 'How much time can you dedicate to daily spiritual practice?',
      options: [
        { id: 1, orderIndex: 1, text: '5-10 minutes' },
        { id: 2, orderIndex: 2, text: '15-30 minutes' },
        { id: 3, orderIndex: 3, text: '30-60 minutes' },
        { id: 4, orderIndex: 4, text: 'More than 1 hour' },
        { id: 5, orderIndex: 5, text: 'Flexible - varies by day' },
      ],
      required: true,
    },
    {
      id: 3,
      orderIndex: 3,
      type: SurveyQuestionType.SINGLE_CHOICE,
      text: 'What type of spiritual practice appeals to you most?',
      options: [
        { id: 1, orderIndex: 1, text: 'Meditation and mindfulness' },
        { id: 2, orderIndex: 2, text: 'Prayer and contemplation' },
        { id: 3, orderIndex: 3, text: 'Journaling and reflection' },
        { id: 4, orderIndex: 4, text: 'Physical practices (yoga, walking)' },
        { id: 5, orderIndex: 5, text: 'Study and learning' },
      ],
      required: true,
    },
    {
      id: 4,
      orderIndex: 4,
      type: SurveyQuestionType.SINGLE_CHOICE,
      text: 'Have you practiced spirituality or mindfulness before?',
      options: [
        { id: 1, orderIndex: 1, text: 'Never - this is completely new' },
        { id: 2, orderIndex: 2, text: 'Occasionally - tried a few times' },
        { id: 3, orderIndex: 3, text: 'Regularly - I have a consistent practice' },
        { id: 4, orderIndex: 4, text: 'Extensively - I consider myself experienced' },
        { id: 5, orderIndex: 5, text: "I'm a teacher or guide in spiritual practices" },
      ],
      required: false,
    },
    {
      id: 5,
      orderIndex: 5,
      type: SurveyQuestionType.SINGLE_CHOICE,
      text: 'What challenges do you face in maintaining a spiritual practice?',
      options: [
        { id: 1, orderIndex: 1, text: 'Finding time in my schedule' },
        { id: 2, orderIndex: 2, text: 'Staying motivated and consistent' },
        { id: 3, orderIndex: 3, text: 'Dealing with distractions' },
        { id: 4, orderIndex: 4, text: 'Knowing what practices to do' },
        { id: 5, orderIndex: 5, text: 'Measuring progress or results' },
      ],
      required: false,
    },
  ],

  completionMessage: {
    title: 'Survey Complete!',
    message: 'Thank you for sharing your preferences. Your personalized spiritual journey awaits.',
    ctaText: 'Start Spiritual Workout',
  },
}

// Mock API function to simulate fetching survey data
export const fetchSurveyData = async (): Promise<SurveyData> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500))

  return surveyData
}

// Mock API function to submit survey responses
export const submitSurveyResponse = async (responses: {
  userInfo: Record<string, string>
  answers: Record<string, string>
}): Promise<{ success: boolean; message: string }> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // Simulate success/failure
  return {
    success: true,
    message: 'Survey responses saved successfully',
  }
}
