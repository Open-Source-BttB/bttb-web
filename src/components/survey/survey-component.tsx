'use client'

import { Sex, User } from '@/auth'
import {
  FieldType,
  Survey,
  SurveyQuestion,
  SurveyQuestionOption,
  SurveyQuestionType,
  UserInfoField,
} from '@/components/survey/types'
import { useAuth } from '@/hooks'
import { SurveyAPI } from '@/lib/api/survey.api'
import { UserAPI } from '@/lib/api/user.api'
import { Card, Spinner } from '@/ui'
import {
  Button,
  Divider,
  Field,
  Fieldset,
  Heading,
  Input,
  Label,
  Legend,
  Radio,
  RadioField,
  RadioGroup,
  Text,
} from '@/ui-kit'
import { LightBulbIcon } from '@heroicons/react/16/solid'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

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

interface SurveyClientProps {
  userInfoFields?: UserInfoField[]
  surveyData: Survey
}

interface UserInfoFormProps {
  userInfoFields: UserInfoField[]
  user: User
  onNext: () => void
  onSuccess?: (updatedUser: User) => void
}

export function UserInfoForm({ userInfoFields, user, onNext, onSuccess }: UserInfoFormProps) {
  const [userInfo, setUserInfo] = useState<User>(user)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleUserInfoSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (userInfo.first_name && userInfo.last_name && userInfo.age && userInfo.sex) {
        userInfo.age = Number(userInfo.age)
        try {
          setIsSubmitting(true)
          // Only send fields the API accepts — never send full User (email, id, role, …)
          // or the backend may persist empty / stale email.
          const payload = {
            first_name:
              typeof userInfo.first_name === 'string' && userInfo.first_name.trim() !== ''
                ? userInfo.first_name.trim()
                : null,
            last_name:
              typeof userInfo.last_name === 'string' && userInfo.last_name.trim() !== ''
                ? userInfo.last_name.trim()
                : null,
            age: Number.isFinite(Number(userInfo.age)) ? Number(userInfo.age) : null,
            sex: userInfo.sex ?? null,
          }
          const updated = await UserAPI.updateMyProfile(payload)
          if (updated) {
            onSuccess?.(updated as User)
          }
          onNext()
        } catch (error) {
          setError('Failed to update profile')
          console.error('Error updating user profile:', error)
        } finally {
          setIsSubmitting(false)
        }
      }
    },
    [userInfo]
  )

  return (
    <Card className="mx-auto max-w-lg p-6">
      <div className="mb-6 text-center">
        <Heading level={2} className="mb-2 text-xl font-semibold text-slate-900 dark:text-slate-100">
          Tell us about yourself
        </Heading>
        <Text className="text-slate-500 dark:text-slate-400">This helps us personalize your spiritual journey</Text>
      </div>

      <form onSubmit={handleUserInfoSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {userInfoFields
            .filter((field) => field.name === 'first_name' || field.name === 'last_name')
            .map((field) => (
              <Field key={field.name}>
                <Label>{field.label}</Label>
                <Input
                  name={field.name}
                  value={(userInfo[field.name as keyof User] || '') as string}
                  onChange={(e) => setUserInfo({ ...userInfo, [field.name]: e.target.value })}
                  required={field.required}
                  type={field.type}
                />
              </Field>
            ))}
        </div>

        {userInfoFields
          .filter((field) => field.name === 'age')
          .map((field) => (
            <Field key={field.name}>
              <Label>{field.label}</Label>
              <Input
                name={field.name}
                type={field.type}
                value={(userInfo[field.name as keyof User] || '') as string}
                onChange={(e) => setUserInfo({ ...userInfo, [field.name]: e.target.value })}
                required={field.required}
              />
            </Field>
          ))}

        {userInfoFields
          .filter((field) => field.name === 'sex')
          .map((field) => (
            <Fieldset key={field.name}>
              <Legend>{field.label}</Legend>
              <RadioGroup
                className="!mt-3"
                name={field.name}
                value={(userInfo[field.name as keyof User] || '') as string}
                onChange={(value) => {
                  setUserInfo({ ...userInfo, [field.name]: value })
                }}
              >
                {field.options?.map((option) => (
                  <RadioField key={option} className="flex items-center space-x-2">
                    <Radio value={option} />
                    <Label>{option}</Label>
                  </RadioField>
                ))}
              </RadioGroup>
            </Fieldset>
          ))}

        {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}

        <Button
          type="submit"
          className="w-full py-3 text-lg"
          disabled={!userInfoFields.every((field) => field.required && Boolean(userInfo[field.name as keyof User]))}
        >
          {isSubmitting ? (
            <>
              <Spinner /> Saving...{' '}
            </>
          ) : (
            'Continue'
          )}
        </Button>
      </form>
    </Card>
  )
}

function SurveyQuestionForm({
  question,
  answer,
  onAnswerSubmit,
  onCancel,
}: {
  question: SurveyQuestion
  answer: SurveyQuestionOption[]
  onAnswerSubmit: (questionId: string, answer: SurveyQuestionOption[]) => Promise<void>
  onCancel: () => void
}) {
  const [selectedAnswer, setSelectedAnswer] = useState<SurveyQuestionOption[]>([...answer])
  const [options, setOptions] = useState<SurveyQuestionOption[]>([...question.options])

  useEffect(() => {
    setSelectedAnswer([...answer])
  }, [answer])

  useEffect(() => {
    setOptions([...question.options])
  }, [question.options])

  return (
    <Card className="mx-auto max-w-lg p-6">
      <div className="mb-6">
        <Text className="mb-6 text-slate-700 dark:text-slate-300"> Question {question.order_index}</Text>
        <Heading level={2} className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
          {question.question}
        </Heading>
      </div>

      {question.type === SurveyQuestionType.SINGLE_CHOICE && (
        <div className="mb-3 space-y-3">
          <RadioGroup
            name={question.id.toString()}
            value={selectedAnswer[0]?.id.toString() || ''}
            onChange={(value) => {
              setSelectedAnswer(options.filter((option) => option.id.toString() === value))
            }}
          >
            {options.map((option) => (
              <RadioField
                key={option.id}
                className="flex cursor-pointer items-center rounded-lg border border-gray-200 px-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
              >
                <Radio value={option.id.toString()} />
                <Label className="p-2 pl-3">{option.option}</Label>
              </RadioField>
            ))}
          </RadioGroup>
        </div>
      )}

      <Divider className="my-6" />

      <div className={`flex ${question.required ? 'justify-end' : 'justify-between'}`}>
        {!question.required && (
          <Button color="teal" onClick={onCancel} className="mr-3">
            <LightBulbIcon className="mr-2" />
            Start Spiritual Workout
          </Button>
        )}
        <Button
          onClick={() => {
            if (selectedAnswer.length) {
              onAnswerSubmit(question.id.toString(), selectedAnswer)
            }
          }}
          disabled={!selectedAnswer.length}
        >
          {question.required ? 'Next' : 'Continue Survey'}
        </Button>
      </div>
    </Card>
  )
}

export default function SurveyComponent({ userInfoFields, surveyData }: SurveyClientProps) {
  const { user } = useAuth()
  const router = useRouter()
  const [shouldRenderUserInfoForm] = useState<boolean>(
    (() => {
      if (!userInfoFields || userInfoFields.length === 0 || !user) return false
      const userInfoFieldsNames = userInfoFields.map((field) => field.name)
      return !userInfoFieldsNames.every((field) => Boolean(user[field]))
    })()
  )

  const [questions] = useState<SurveyQuestion[]>(surveyData.questions)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(shouldRenderUserInfoForm ? -1 : 0)
  const [currentQuestion, setCurrentQuestion] = useState<SurveyQuestion | null>(questions[currentQuestionIndex] || null)

  const [answers, setAnswers] = useState<Record<string, SurveyQuestionOption[]>>({})
  const [surveyTakenId, setSurveyTakenId] = useState<string | null>(null)

  const handleAnswerSubmit = async (questionId: string, value: SurveyQuestionOption[]) => {
    try {
      // Ensure survey is started before submitting the first answer
      let startedId = surveyTakenId
      if (!startedId) {
        startedId = await SurveyAPI.startSurvey(surveyData.id)
        setSurveyTakenId(startedId)
      }

      const optionIds = value.map((o) => o.id).filter((id): id is number => typeof id === 'number')
      await SurveyAPI.submitAnswer({
        survey_taken_id: startedId,
        question_id: Number(questionId),
        option_ids: optionIds,
      })

      setAnswers((prev) => ({ ...prev, [questionId]: value }))

      const isLast = currentQuestionIndex >= questions.length - 1
      if (isLast) {
        handleStartWorkout()
      } else {
        nextQuestion()
      }
    } catch (error) {
      console.error('Failed to submit survey answer', error)
    }
  }

  const nextQuestion = useCallback(() => {
    const nextQuestion = questions[currentQuestionIndex + 1]
    console.log('nextQuestion', nextQuestion?.question)
    if (nextQuestion) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setCurrentQuestion(nextQuestion)
    } else {
      setCurrentQuestion(null)
      setCurrentQuestionIndex(-1)
      handleStartWorkout()
    }
  }, [currentQuestionIndex, questions])

  const handleStartWorkout = () => {
    router.push('/workout')
  }

  return (
    <div className="space-y-6 py-10">
      {shouldRenderUserInfoForm && !currentQuestion && userInfoFields && user && (
        <UserInfoForm userInfoFields={userInfoFields} user={user} onNext={nextQuestion} />
      )}

      {currentQuestion && (
        <SurveyQuestionForm
          question={currentQuestion}
          answer={answers[currentQuestion.id.toString()] || []}
          onAnswerSubmit={handleAnswerSubmit}
          onCancel={() => handleStartWorkout()}
        />
      )}
    </div>
  )
}
