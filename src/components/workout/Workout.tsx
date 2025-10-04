'use client'

import { VideoPlayer, VideoPlayerEvent } from '@/components/VideoPlayer'
import { Badge } from '@/ui-components/badge'
import { Button } from '@/ui-components/button'
import { Card } from '@/ui-components/card'
import { Checkbox, CheckboxField, CheckboxGroup } from '@/ui-components/checkbox'
import { Divider } from '@/ui-components/divider'
import { Description, Fieldset, Label } from '@/ui-components/fieldset'
import { Heading } from '@/ui-components/heading'
import { Text } from '@/ui-components/text'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { WorkoutPlan, WorkoutStep } from './types'
import { useWorkoutSession } from './useWorkoutSession'

interface WorkoutProps {
  plan: WorkoutPlan
}

interface StepSelectorPRops {
  steps: WorkoutStep[]
  onChange: (stepId: string, checked: boolean) => void
}

function StepSelector({ steps, onChange }: StepSelectorPRops) {
  const selectedCount = useMemo(() => steps.filter((step) => step.isSelected).length, [steps])
  return (
    <Card className="space-y-6 p-8 shadow-lg">
      <div className="space-y-1 text-left">
        <Heading level={2} className="text-lg font-semibold text-gray-900">
          Choose your steps
        </Heading>
        <Text className="text-sm text-gray-600">Select the practices you would like to include.</Text>
      </div>

      <Fieldset>
        <CheckboxGroup>
          {steps.map((step, index) => (
            <CheckboxField key={step.id}>
              <Checkbox
                name="workout-steps"
                value={step.id}
                checked={step.isSelected}
                onChange={(checked) => onChange(step.id, checked)}
                aria-label={`${step.isSelected ? 'Deselect' : 'Select'} ${step.videoTitle}`}
              />
              <Label>{`Step ${index + 1} · ${step.videoTitle}`}</Label>
              <Description>{step.videoDescription}</Description>
            </CheckboxField>
          ))}
        </CheckboxGroup>
      </Fieldset>

      <Divider />

      <div className="flex flex-wrap items-center justify-end">
        <Button type="submit" disabled={selectedCount === 0} className="min-w-[140px]">
          Start ({selectedCount})
        </Button>
      </div>
    </Card>
  )
}

const getStepCardClasses = (step: WorkoutStep) => {
  if (!step.isSelected) {
    return 'border-gray-200 bg-gray-50 text-gray-200'
  }
  if (step.isCurrent) {
    return 'border-blue-200 bg-blue-50 text-blue-700 shadow-md'
  }
  if (step.isCompleted) {
    return 'border-green-200 bg-green-50/80 text-green-700'
  }
  return 'border-gray-200 bg-white text-gray-800'
}

const getStepStatusLabel = (step: WorkoutStep) => {
  if (step.isCompleted) return 'Completed'
  if (!step.isSelected) return 'Skipped'
  if (step.isCurrent) return 'Playing now'
  return 'Queued'
}

function useDescription(description?: string) {
  const [expanded, setExpanded] = useState(false)

  const toggle = useCallback(() => {
    setExpanded((prev) => !prev)
  }, [])

  return {
    expanded,
    toggle,
    content: description ?? '',
  }
}

export default function Workout({ plan }: WorkoutProps) {
  const { steps, toggleSelection, activateSelection, markComplete } = useWorkoutSession(plan.steps)

  const [isStarted, setIsStarted] = useState(false)

  const currentStepRef = useRef<WorkoutStep | undefined>(undefined)
  const currentStep = useMemo<WorkoutStep | undefined>(() => {
    const currentStep = steps.find((step) => step.isCurrent)
    if (currentStep) {
      currentStepRef.current = currentStep
    }
    return currentStepRef.current
  }, [steps])

  const hasCompletedSession = useMemo(
    () => steps.length > 0 && steps.every((step) => step.isCompleted || !step.isSelected),
    [steps]
  )

  const descriptionState = useDescription(currentStep?.videoDescription)

  const handleSetupSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (steps.length === 0) {
        return
      }
      activateSelection()
      setIsStarted(true)
    },
    [activateSelection, steps.length]
  )

  const handleVideoEvent = useCallback(
    (event: VideoPlayerEvent) => {
      if (!currentStep) {
        return
      }

      switch (event) {
        case 'complete':
          console.log('currentStep :: markComplete', currentStep)
          markComplete(currentStep.id)
          break
        default:
          break
      }
    },
    [currentStep]
  )

  if (!isStarted) {
    return (
      <form onSubmit={handleSetupSubmit} className="mx-auto max-w-3xl py-12">
        <StepSelector steps={steps} onChange={toggleSelection} />
      </form>
    )
  }

  return (
    <div className="relative mx-auto flex flex-col shadow-xl">
      <div className="sticky top-0 z-20 flex flex-col bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="px-6 py-4">
          <Heading level={2} className="text-2xl font-semibold text-white">
            {plan.workout.name}
          </Heading>
        </div>
        <VideoPlayer
          title={currentStep?.videoTitle ?? plan.workout.name}
          videoId={currentStep?.youtubeId ?? ''}
          autoPlay
          //   muted
          onEvent={handleVideoEvent}
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <section className="space-y-4">
          {descriptionState.content && (
            <div className="max-w-3xl">
              <Text className={`text-sm text-gray-700 ${descriptionState.expanded ? '' : 'line-clamp-2'}`}>
                {descriptionState.content}
              </Text>
              {descriptionState.content.length > 160 && (
                <button
                  type="button"
                  className="mt-2 text-sm font-medium text-blue-600 hover:text-blue-500"
                  onClick={descriptionState.toggle}
                >
                  {descriptionState.expanded ? 'Show less' : 'Show more'}
                </button>
              )}
            </div>
          )}

          <div className="space-y-3">
            {steps.map((step, index) => (
              <div key={step.id} className={`rounded-xl border px-4 py-2 transition ${getStepCardClasses(step)}`}>
                <div className="flex flex-col gap-1">
                  <div className="relative">
                    {(step.isCompleted || step.isCurrent || !step.isSelected) && (
                      <span className="absolute top-0 right-0">
                        {step.isCompleted && <Badge color="green">Completed</Badge>}
                        {step.isCurrent && !step.isCompleted && <Badge color="blue">Playing</Badge>}
                        {!step.isSelected && !step.isCompleted && !step.isCurrent && (
                          <Badge color="zinc">Skipped</Badge>
                        )}
                      </span>
                    )}
                    <Text className="text-lg font-semibold">{`${index + 1}. ${step.videoTitle}`}</Text>
                    <Text className="text-sm text-gray-700">{step.videoDescription}</Text>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {hasCompletedSession && (
            <Card className="mt-6 border border-green-200 bg-green-50 p-5 text-center">
              <Text className="text-lg font-semibold text-green-700">Beautiful work! You completed this session.</Text>
            </Card>
          )}
        </section>
      </div>
    </div>
  )
}
