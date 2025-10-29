'use client'

import { VideoPlayer, VideoPlayerEvent } from '@/components/VideoPlayer'
import { ConversationAPI } from '@/lib/api/conversation.api'
import { WorkoutAPI } from '@/lib/api/workout.api'
import { Card } from '@/ui'
import {
  Badge,
  Button,
  Checkbox,
  CheckboxField,
  CheckboxGroup,
  Description,
  Divider,
  Fieldset,
  Heading,
  Label,
  Text,
} from '@/ui-kit'
import { ChatBubbleLeftIcon, CheckIcon, NoSymbolIcon, PlayCircleIcon, PlayIcon } from '@heroicons/react/16/solid'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { WorkoutPlan, WorkoutStep } from './types'
import { useWorkoutSession } from './useWorkoutSession'

interface WorkoutProps {
  plan: WorkoutPlan
}

interface StepSelectorPRops {
  steps: WorkoutStep[]
  onChange: (stepId: string, checked: boolean) => void
  includeChatWithLibrarian?: boolean
  chatSelected?: boolean
  onToggleChat?: (checked: boolean) => void
}

function StepSelector({
  steps,
  onChange,
  includeChatWithLibrarian = true,
  chatSelected = false,
  onToggleChat,
}: StepSelectorPRops) {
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
              {/* <Description>{step.videoDescription}</Description> */}
            </CheckboxField>
          ))}

          {includeChatWithLibrarian && (
            <>
              <Divider />
              <CheckboxField>
                <Checkbox
                  name="chat-with-librarian"
                  value="chat-with-librarian"
                  checked={chatSelected}
                  onChange={(checked) => onToggleChat && onToggleChat(checked)}
                  aria-label={`${chatSelected ? 'Deselect' : 'Select'} Chat With Librarian`}
                />
                <Label>Chat With Librarian</Label>
                <Description>Finish with a guided chat about your session.</Description>
              </CheckboxField>
            </>
          )}
        </CheckboxGroup>
      </Fieldset>

      {/* <Divider /> */}

      <div className="flex flex-wrap items-center justify-end">
        <Button type="submit" disabled={selectedCount === 0 && !chatSelected} className="min-w-[140px]">
          {/* Start ({selectedCount}) */}
          Start
        </Button>
      </div>
    </Card>
  )
}

const getStepCardClasses = (step?: WorkoutStep) => {
  const defaultClasses = 'border-gray-200 bg-white text-gray-800'
  if (!step) {
    return defaultClasses
  }
  if (!step.isSelected) {
    return 'border-gray-200 bg-gray-50 text-gray-400'
  }
  if (step.isCurrent) {
    return 'border-blue-200 bg-blue-50 text-blue-700 shadow-md'
  }
  if (step.isCompleted) {
    return 'border-green-200 bg-green-50/80 text-green-700'
  }
  return defaultClasses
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

export default function WorkoutComponent({ plan }: WorkoutProps) {
  const { steps, toggleSelection, activateSelection, markComplete } = useWorkoutSession(plan.steps)

  const [isStarted, setIsStarted] = useState(false)
  const [chatWithLibrarian, setChatWithLibrarian] = useState(true)
  const convoCreatedRef = useRef(false)
  const router = useRouter()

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

  const startChat = useCallback(async () => {
    const librarianAgentId = process.env.NEXT_PUBLIC_LIBRARIAN_AGENT_ID || '6ac69369-116c-4a28-85df-6abde4c04d2e'
    if (!librarianAgentId) {
      convoCreatedRef.current = true
      return
    }
    try {
      const name = `Chat With Librarian · ${plan.workout.name}`
      const convo = await ConversationAPI.createConversation({
        name,
        agent_id: librarianAgentId,
        metadata: {
          workout: {
            id: plan.workout.id,
            selectedYoutubeIds: steps.filter((step) => step.isSelected).map((step) => step.youtubeId),
          },
        },
      })
      convoCreatedRef.current = true
      router.push(`/c/${convo.id}`)
    } catch (e) {
      convoCreatedRef.current = true
      // swallow; keep the completion card
    }
  }, [plan.workout.name, router, steps])

  useEffect(() => {
    if (!isStarted) return
    if (!hasCompletedSession) return
    if (!chatWithLibrarian) return
    if (convoCreatedRef.current) return

    startChat()
  }, [isStarted, hasCompletedSession, chatWithLibrarian, startChat])

  const descriptionState = useDescription(currentStep?.videoDescription)

  const handleSetupSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()

      const onlyChatSelected = chatWithLibrarian && steps.length >= 0 && steps.every((step) => !step.isSelected)
      if (onlyChatSelected) {
        startChat()
        return
      }

      if (steps.length === 0) {
        return
      }

      activateSelection()
      setIsStarted(true)
    },
    [activateSelection, steps, chatWithLibrarian, startChat]
  )

  const handleVideoEvent = useCallback(
    async (event: VideoPlayerEvent) => {
      if (!currentStep) {
        return
      }

      const ytVideoId = currentStep.youtubeId
      const workoutId = plan.workout.id
      // Avoid duplicate posts for the same milestone per video
      const sentMilestonesKey = `${ytVideoId}::sent`
      const sentMilestones: Set<VideoPlayerEvent> = (window as any)[sentMilestonesKey] || new Set()

      const postOnce = async (milestone: VideoPlayerEvent) => {
        if (milestone && sentMilestones.has(milestone)) return
        try {
          const eventMap: Record<Partial<VideoPlayerEvent>, 'start' | 'q_25' | 'q_50' | 'q_75' | 'complete'> = {
            ready: 'start', // not sent; guard below
            start: 'start',
            play: 'start', // treat play as start; guard will dedupe
            pause: 'start', // not sent; guard below
            '25': 'q_25',
            '50': 'q_50',
            '75': 'q_75',
            complete: 'complete',
          }

          // Skip noisy events we don't send
          if (milestone === 'ready' || milestone === 'pause') return

          await WorkoutAPI.postProgress({
            workout_id: workoutId,
            yt_video_id: ytVideoId,
            event: eventMap[milestone],
          })
          if (milestone) {
            sentMilestones.add(milestone)
            ;(window as any)[sentMilestonesKey] = sentMilestones
          }
        } catch (e) {
          console.error('Failed to post workout progress', e)
        }
      }

      switch (event) {
        case 'start':
          await postOnce('start')
          break
        case '25':
          await postOnce('25')
          break
        case '50':
          await postOnce('50')
          break
        case '75':
          await postOnce('75')
          break
        case 'complete':
          console.log('currentStep :: markComplete', currentStep)
          markComplete(currentStep.id)
          await postOnce('complete')
          break
        default:
          break
      }
    },
    [currentStep, plan.workout.id]
  )

  if (!isStarted) {
    return (
      <form onSubmit={handleSetupSubmit} className="mx-auto max-w-3xl py-12">
        <StepSelector
          steps={steps}
          onChange={toggleSelection}
          includeChatWithLibrarian
          chatSelected={chatWithLibrarian}
          onToggleChat={setChatWithLibrarian}
        />
      </form>
    )
  }

  return (
    <div className="relative mx-auto flex flex-col shadow-xl">
      <div className="sticky top-0 z-20 flex flex-col bg-gradient-to-r from-orange-500 to-orange-400 text-white">
        <div className="h-[60px] max-h-[60px] min-h-[60px] px-6 py-4">
          <h4 className="overflow-hidden text-xl/8 font-bold text-ellipsis whitespace-nowrap text-white">
            {plan.playlist.title}
          </h4>
        </div>
        <VideoPlayer
          title={currentStep?.videoTitle ?? plan.playlist.title}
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
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    className="mt-2 px-8 text-[.7rem] font-medium text-zinc-400 hover:text-zinc-500"
                    onClick={descriptionState.toggle}
                  >
                    {descriptionState.expanded ? 'Show less' : 'Show more'}
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="space-y-3">
            {steps.map((step, index) => (
              <div key={step.id} className={`px-4 py-2 transition ${getStepCardClasses(step)}`}>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 font-semibold">
                    {step.isCompleted && <CheckIcon className="h-4 w-4 text-green-600" aria-hidden="true" />}
                    {step.isCurrent && !step.isCompleted && (
                      <PlayIcon className="text-blue-00 h-5 w-5" aria-hidden="true" />
                    )}
                    {!step.isSelected && <NoSymbolIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />}
                    {step.isSelected && !step.isCompleted && !step.isCurrent && (
                      <PlayIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                    )}
                    {`${index + 1}. ${step.videoTitle}`}
                  </div>
                  <div className="text-xs text-gray-400">{step.videoDescription}</div>
                </div>
              </div>
            ))}

            {chatWithLibrarian && (
              <div className={`px-4 py-2 transition ${getStepCardClasses()}`}>
                <div className="flex flex-col gap-1">
                  <div className="relative">
                    {/* <span className="absolute top-0 right-0">
                      <Badge color="blue">Coming Up</Badge>
                    </span> */}
                    <div className="flex items-center gap-2 font-semibold">
                      <ChatBubbleLeftIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                      {`${steps.length + 1}. Chat with Librarian`}
                    </div>
                    <div className="text-xs text-gray-500">
                      You'll have a chance to reflect or ask questions with our friendly Librarian after your last step.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {hasCompletedSession && !chatWithLibrarian && (
            <Card className="mt-6 border border-green-200 bg-green-50 p-5 text-center">
              <Text className="text-lg font-semibold text-green-700">Beautiful work! You completed this session.</Text>
            </Card>
          )}
        </section>
      </div>
    </div>
  )
}
