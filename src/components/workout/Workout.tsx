'use client'

import { VideoPlayer, VideoPlayerEvent } from '@/components/VideoPlayer'
import { Button } from '@/ui-components/button'
import { Card } from '@/ui-components/card'
import { Checkbox, CheckboxField, CheckboxGroup } from '@/ui-components/checkbox'
import { Divider } from '@/ui-components/divider'
import { Description, Fieldset, Label } from '@/ui-components/fieldset'
import { Heading } from '@/ui-components/heading'
import { Text } from '@/ui-components/text'
import { useCallback, useMemo, useState } from 'react'
import { WorkoutPlan, WorkoutStep } from './types'
import { useWorkoutSession } from './useWorkoutSession'

interface WorkoutProps {
  plan: WorkoutPlan
}

interface StepSelectorPRops {
  steps: WorkoutStep[]
  onChange: (stepId: string, checked: boolean) => void
  selectedCount: number
}

function StepSelector({ steps, onChange, selectedCount }: StepSelectorPRops) {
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
            <CheckboxField key={step.videoId}>
              <Checkbox
                name="workout-steps"
                value={step.videoId}
                checked={step.isSelected}
                onChange={(checked) => onChange(step.videoId, checked)}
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
    return 'border-gray-200 bg-gray-50 text-gray-500'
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
  const { steps, toggleSelection, activateSelection, markComplete, markSkipped } = useWorkoutSession(plan.steps)
  const [isStarted, setIsStarted] = useState(false)

  const selectedSteps = useMemo(() => steps.filter((step) => step.isSelected), [steps])
  const currentStep = useMemo(() => selectedSteps.find((step) => step.isCurrent) ?? selectedSteps[0], [selectedSteps])
  const hasCompletedSession = useMemo(
    () => selectedSteps.length > 0 && selectedSteps.every((step) => step.isCompleted || !step.isSelected),
    [selectedSteps]
  )

  const descriptionState = useDescription(currentStep?.videoDescription)

  const handleSetupSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (selectedSteps.length === 0) {
        return
      }

      activateSelection()
      setIsStarted(true)
    },
    [activateSelection, selectedSteps.length]
  )

  const handleVideoEvent = useCallback(
    (event: VideoPlayerEvent) => {
      if (!currentStep) {
        return
      }

      switch (event) {
        case 'complete':
          markComplete(currentStep.videoId)
          break
        default:
          break
      }
    },
    [currentStep, markComplete]
  )

  if (!isStarted) {
    return (
      <form onSubmit={handleSetupSubmit} className="mx-auto max-w-3xl py-12">
        <StepSelector steps={steps} onChange={toggleSelection} selectedCount={selectedSteps.length} />
      </form>
    )
  }

  return (
    <div className="relative mx-auto flex flex-col shadow-xl">
      <div className="sticky top-0 z-20 -mx-3 -mt-3 flex flex-col bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="px-6 py-5">
          <Heading level={2} className="text-2xl font-semibold text-white">
            {plan.workout.name}
          </Heading>
        </div>
        <VideoPlayer
          title={currentStep?.videoTitle ?? plan.workout.name}
          videoId={currentStep?.youtubeId ?? ''}
          autoPlay
          muted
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
            {selectedSteps.map((step, index) => (
              <div key={step.videoId} className={`rounded-xl border p-5 transition ${getStepCardClasses(step)}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Text className="text-xs font-semibold tracking-wide uppercase">{getStepStatusLabel(step)}</Text>
                    <Heading level={4} className="text-lg font-semibold">
                      {`${index + 1}. ${step.videoTitle}`}
                    </Heading>
                  </div>
                </div>
                <Text className="mt-2 text-sm text-gray-700">{step.videoDescription}</Text>

                {step.isCurrent && (
                  <div className="mt-3 flex gap-2">
                    <Button outline onClick={() => markSkipped(step.videoId)}>
                      Skip
                    </Button>
                    <Button onClick={() => markComplete(step.videoId)}>Complete</Button>
                  </div>
                )}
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
