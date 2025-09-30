'use client'

import {
  SurveyData,
  SurveyQuestion,
  SurveyQuestionOption,
  SurveyQuestionType,
  UserInfoField,
} from '@/components/survey/types'
import { Button } from '@/ui-components/button'
import { Card } from '@/ui-components/card'
import { Divider } from '@/ui-components/divider'
import { Field, Fieldset, Label, Legend } from '@/ui-components/fieldset'
import { Heading } from '@/ui-components/heading'
import { Input } from '@/ui-components/input'
import { Radio, RadioField, RadioGroup } from '@/ui-components/radio'
import { Text } from '@/ui-components/text'
import { LightBulbIcon } from '@heroicons/react/16/solid'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { User } from '../auth/types'

interface SurveyClientProps {
  userInfoFields?: UserInfoField[]
  surveyData: SurveyData
}

interface UserInfoFormProps {
  userInfoFields: UserInfoField[]
  user: User
  onSubmit: (userInfo: User) => void
}

function UserInfoForm({ userInfoFields, user, onSubmit }: UserInfoFormProps) {
  const [userInfo, setUserInfo] = useState<User>(user)

  const handleUserInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (userInfo.first_name && userInfo.last_name && userInfo.age && userInfo.sex) {
      // TODO: save this to backend
      onSubmit(userInfo)
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <div className="mb-6 text-center">
        <Heading level={2} className="mb-2 text-xl font-semibold text-gray-900">
          Tell us about yourself
        </Heading>
        <Text className="text-gray-600">This helps us personalize your spiritual journey</Text>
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

        <Button
          type="submit"
          className="w-full py-3 text-lg"
          disabled={!userInfoFields.every((field) => field.required && Boolean(userInfo[field.name as keyof User]))}
        >
          Continue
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
  onAnswerSubmit: (questionId: string, answer: SurveyQuestionOption[]) => void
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
    <Card className="mx-auto max-w-md">
      <div className="mb-6">
        <Text className="mb-6 text-gray-700"> Question {question.id}</Text>
        <Heading level={2} className="mb-4 text-lg font-semibold text-gray-900">
          {question.text}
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
                className="flex cursor-pointer items-center rounded-lg border border-gray-200 px-2 hover:bg-gray-50"
              >
                <Radio value={option.id.toString()} />
                <Label className="p-2 pl-3">{option.text}</Label>
              </RadioField>
            ))}
          </RadioGroup>
        </div>
      )}

      <Divider className="my-6" />

      <div className={`flex ${question.required ? 'justify-end' : 'justify-between'}`}>
        {!question.required && (
          <Button outline onClick={onCancel} className="mr-3">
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

export default function Survey({ userInfoFields, surveyData }: SurveyClientProps) {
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

  const handleAnswerSubmit = (questionId: string, value: SurveyQuestionOption[]) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
    nextQuestion()
  }

  const nextQuestion = useCallback(() => {
    const nextQuestion = questions[currentQuestionIndex + 1]
    console.log('nextQuestion', nextQuestion?.text)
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

  // const handleBack = () => {
  //   if (!surveyConfig) return

  //   if (currentStep === 'user-info') return

  //   const currentQuestionId = parseInt(currentStep.replace('question-', ''))
  //   const currentQuestionIndex = surveyConfig.questions.findIndex((q) => q.id === currentQuestionId)

  //   if (currentQuestionIndex === 0) {
  //     setCurrentStep('user-info')
  //   } else {
  //     const previousQuestion = surveyConfig.questions[currentQuestionIndex - 1]
  //     setCurrentStep(`question-${previousQuestion.id}`)
  //   }
  // }

  // const renderComplete = () => {
  //   if (!surveyConfig) {
  //     return <div>Loading...</div>
  //   }

  //   return (
  //     <Card className="mx-auto max-w-md p-6 text-center">
  //       <div className="mb-6">
  //         <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
  //           <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  //             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  //           </svg>
  //         </div>
  //         <Heading level={2} className="mb-2 text-xl font-semibold text-gray-900">
  //           {surveyConfig.completionMessage.title}
  //         </Heading>
  //         <Text className="text-gray-600">{surveyConfig.completionMessage.message}</Text>
  //       </div>

  //       <Button onClick={handleStartWorkout} className="w-full py-3 text-lg">
  //         {surveyConfig.completionMessage.ctaText}
  //       </Button>
  //     </Card>
  //   )
  // }

  // // Helper function to check if current step is a question
  // const isQuestionStep = (step: SurveyStep): step is `question-${number}` => {
  //   return step.startsWith('question-')
  // }

  // // Get current question ID from step
  // const getCurrentQuestionId = (): number | null => {
  //   if (isQuestionStep(currentStep)) {
  //     return parseInt(currentStep.replace('question-', ''))
  //   }
  //   return null
  // }

  return (
    <div className="space-y-6 py-10">
      {shouldRenderUserInfoForm && !currentQuestion && userInfoFields && user && (
        <UserInfoForm userInfoFields={userInfoFields} user={user} onSubmit={() => nextQuestion()} />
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
