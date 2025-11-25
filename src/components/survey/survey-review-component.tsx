'use client'

import { SurveyQuestionType, SurveyQuestionWithAnswer, SurveyWithAnswers } from '@/components/survey/types'
import { SurveyAPI } from '@/lib/api/survey.api'
import { Card, Spinner } from '@/ui'
import {
  Button,
  Checkbox,
  CheckboxField,
  CheckboxGroup,
  Heading,
  Label,
  Radio,
  RadioField,
  RadioGroup,
  Text,
} from '@/ui-kit'
import { ChevronUpIcon, PencilIcon } from '@heroicons/react/16/solid'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

interface SurveyReviewComponentProps {
  surveyData: SurveyWithAnswers
}

function QuestionCard({
  question,
  currentAnswer,
  onChangeAnswer,
}: {
  question: SurveyQuestionWithAnswer
  currentAnswer: number[]
  onChangeAnswer: (questionId: number, optionIds: number[]) => void
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [selectedOptions, setSelectedOptions] = useState<number[]>(currentAnswer)

  const isMultiChoice = question.type === SurveyQuestionType.MULTI_CHOICE

  // Sync selectedOptions when currentAnswer changes from parent
  useEffect(() => {
    if (!isEditing) {
      setSelectedOptions(currentAnswer)
    }
  }, [currentAnswer, isEditing])

  const currentAnswerText = question.options
    .filter((opt) => currentAnswer.includes(opt.id))
    .map((opt) => opt.option)
    .join(', ')

  const handleSave = () => {
    if (selectedOptions.length > 0 || !question.required) {
      onChangeAnswer(question.id, selectedOptions)
      setIsEditing(false)
    }
  }

  const handleClose = () => {
    setSelectedOptions(currentAnswer)
    setIsEditing(false)
  }

  const handleOptionToggle = (optionId: number, checked: boolean) => {
    if (isMultiChoice) {
      setSelectedOptions((prev) => (checked ? [...prev, optionId] : prev.filter((id) => id !== optionId)))
    } else {
      setSelectedOptions(checked ? [optionId] : [])
    }
  }

  return (
    <Card className="mx-auto max-w-2xl px-6 py-4">
      <div className="mb-4 flex flex-col">
        <div className="align-center flex justify-between">
          <div className="flex items-center">
            <Text className="text-sm text-slate-500 dark:text-slate-400">Question {question.order_index}</Text>
          </div>

          {isEditing ? (
            <button
              onClick={handleClose}
              className="ml-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
              aria-label="Close options"
            >
              <ChevronUpIcon className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="ml-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-slate-50 text-indigo-600 transition-colors hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-400 dark:hover:bg-indigo-900/30"
              aria-label="Change answer"
            >
              <PencilIcon className="h-4 w-4" />
            </button>
          )}
        </div>
        <Heading level={6} className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
          {question.question}
        </Heading>
      </div>

      {isEditing ? (
        <div className="space-y-4">
          <div className="space-y-3">
            {isMultiChoice ? (
              <CheckboxGroup>
                {question.options.map((option) => (
                  <CheckboxField
                    key={option.id}
                    className="flex cursor-pointer items-center rounded-lg border border-gray-200 px-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                  >
                    <Checkbox
                      name={`question-${question.id}`}
                      value={option.id.toString()}
                      checked={selectedOptions.includes(option.id)}
                      onChange={(checked) => handleOptionToggle(option.id, checked)}
                    />
                    <Label className="p-2 pl-3">{option.option}</Label>
                  </CheckboxField>
                ))}
              </CheckboxGroup>
            ) : (
              <RadioGroup
                name={`question-${question.id}`}
                value={selectedOptions[0]?.toString() || ''}
                onChange={(value) => {
                  const newOptionId = Number(value)
                  setSelectedOptions([newOptionId])
                  onChangeAnswer(question.id, [newOptionId])
                }}
              >
                {question.options.map((option) => (
                  <RadioField
                    key={option.id}
                    className="flex cursor-pointer items-center rounded-lg border border-gray-200 px-2 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                  >
                    <Radio value={option.id.toString()} />
                    <Label className="p-2 pl-3">{option.option}</Label>
                  </RadioField>
                ))}
              </RadioGroup>
            )}
          </div>
          {isMultiChoice && (
            <div className="flex justify-end gap-3 pt-2">
              <Button outline onClick={handleClose}>
                Close
              </Button>
              <Button onClick={handleSave} disabled={question.required && selectedOptions.length === 0}>
                Save
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
          <Text className="text-sm font-medium text-slate-600 dark:text-slate-300">Your answer:</Text>
          <Text className="mt-1 text-slate-900 dark:text-slate-100">{currentAnswerText || 'No answer provided'}</Text>
        </div>
      )}
    </Card>
  )
}

export default function SurveyReviewComponent({ surveyData }: SurveyReviewComponentProps) {
  const router = useRouter()
  const [answers, setAnswers] = useState<Record<number, number[]>>(() => {
    const initial: Record<number, number[]> = {}
    surveyData.questions.forEach((q) => {
      if (q.answer?.option_ids) {
        initial[q.id] = q.answer.option_ids
      }
    })
    return initial
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChangeAnswer = useCallback((questionId: number, optionIds: number[]) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIds }))
  }, [])

  const handleDone = useCallback(async () => {
    try {
      setIsSubmitting(true)

      // Start a new survey
      const newSurveyTakenId = await SurveyAPI.startSurvey(surveyData.survey.id)

      // Submit all answers (filter out empty arrays)
      const answerPromises = Object.entries(answers)
        .filter(([, optionIds]) => optionIds.length > 0)
        .map(([questionId, optionIds]) =>
          SurveyAPI.submitAnswer({
            survey_taken_id: newSurveyTakenId,
            question_id: Number(questionId),
            option_ids: optionIds,
          })
        )

      await Promise.all(answerPromises)

      // Redirect to workout page or wherever appropriate
      router.push('/workout')
    } catch (error) {
      console.error('Failed to save survey answers:', error)
      alert('Failed to save your answers. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }, [answers, surveyData.survey.id, router])

  const sortedQuestions = [...surveyData.questions].sort((a, b) => a.order_index - b.order_index)

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <Heading level={1} className="mb-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {surveyData.survey.name}
          </Heading>
          {/* {surveyData.survey.description && (
            <Text className="text-slate-500 dark:text-slate-400">{surveyData.survey.description}</Text>
          )} */}
        </div>

        {/* Questions List */}
        <div className="space-y-6 pb-24">
          {sortedQuestions.map((question) => (
            <QuestionCard
              key={question.id}
              question={question}
              currentAnswer={answers[question.id] || question.answer?.option_ids || []}
              onChangeAnswer={handleChangeAnswer}
            />
          ))}
        </div>

        <div className="fixed right-0 bottom-0 left-0 border-t border-gray-200 bg-white/95 backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
          <div className="mx-auto max-w-2xl px-4 py-4">
            <Button onClick={handleDone} disabled={isSubmitting} className="w-full py-3 text-lg">
              {isSubmitting ? (
                <>
                  <Spinner /> Saving...
                </>
              ) : (
                <>
                  <PencilIcon className="mr-2 inline-block h-5 w-5" aria-hidden="true" /> Done
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
