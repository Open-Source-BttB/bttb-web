'use client'

import { VideoPlayer, VideoPlayerEvent } from '@/components/VideoPlayer'
import { ConversationAPI } from '@/lib/api/conversation.api'
import { WorkoutAPI } from '@/lib/api/workout.api'
import { formatDateTimeInCentralTime, trackVideoInteraction, trackWorkoutProgress } from '@/lib/utils'
import { Card } from '@/ui'
import { Button, Checkbox, CheckboxField, CheckboxGroup, Description, Fieldset, Heading, Label, Text } from '@/ui-kit'
import { ChatBubbleLeftIcon, CheckIcon, NoSymbolIcon, PlayIcon } from '@heroicons/react/16/solid'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { WorkoutPlan, WorkoutStep } from './types'
import { useWorkoutSession } from './useWorkoutSession'

interface WorkoutProps {
  plan: WorkoutPlan
  preview?: boolean
  allowStepClick?: boolean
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
        <Heading level={2} className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Choose your steps
        </Heading>
        <Text className="text-sm text-slate-500 dark:text-slate-400">
          Select the practices you would like to include.
        </Text>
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
              <CheckboxField>
                <Checkbox
                  name="chat-with-librarian"
                  value="chat-with-librarian"
                  checked={chatSelected}
                  onChange={(checked) => onToggleChat && onToggleChat(checked)}
                  aria-label={`${chatSelected ? 'Deselect' : 'Select'} Chat With Librarian`}
                />
                <Label>{`Step ${steps.length + 1} · Chat with Librarian`}</Label>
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

export default function WorkoutComponent({ plan, preview = false, allowStepClick = false }: WorkoutProps) {
  const { agent_id: librarianAgentId, workout, playlist } = plan
  const { steps, toggleSelection, activateSelection, markComplete, clickStep } = useWorkoutSession(plan.steps)

  const [isStarted, setIsStarted] = useState(preview ? true : false)
  const [chatWithLibrarian, setChatWithLibrarian] = useState(!!librarianAgentId)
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
    if (!librarianAgentId) {
      convoCreatedRef.current = true
      return
    }
    try {
      // Format: YYYY-MM-DD · HH:mm:ssCT in US Central Time
      const ctDateTime = formatDateTimeInCentralTime()
      const name = `Chat With Librarian · Workout ${ctDateTime}`
      const convo = await ConversationAPI.createConversation({
        name,
        agent_id: librarianAgentId,
        metadata: {
          workout: {
            id: workout.id,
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
  }, [workout.name, workout.id, router, steps])

  const getStepCardClasses = useCallback(
    (step?: WorkoutStep) => {
      const defaultClasses =
        'border-gray-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100'

      if (!step) {
        return defaultClasses
      }

      if (preview) {
        if (currentStep?.id === step.id) {
          return `${defaultClasses} rounded-sm cursor-default ring-1 ring-indigo-400`
        }

        return `${defaultClasses} rounded-sm cursor-default shadow-xs`
      }

      if (!step.isSelected) {
        return 'border-gray-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
      }
      if (step.isCurrent) {
        return 'border-indigo-300 bg-indigo-50 text-indigo-700 shadow-md dark:border-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
      }
      if (step.isCompleted) {
        return 'border-green-200 bg-green-50/80 text-green-700 dark:border-green-700 dark:bg-green-900/30 dark:text-green-300'
      }
      return defaultClasses
    },
    [preview, currentStep]
  )

  useEffect(() => {
    if (preview) return
    if (!isStarted) return
    if (!hasCompletedSession) return

    // Track workout completion
    // trackWorkoutProgress(workout.id, 'complete')

    if (!chatWithLibrarian) return
    if (convoCreatedRef.current) return

    startChat()
  }, [isStarted, hasCompletedSession, chatWithLibrarian, startChat, preview, workout.id])

  const descriptionState = useDescription(currentStep?.videoDescription)

  const handleSetupSubmit = useCallback(
    (event?: React.FormEvent<HTMLFormElement>) => {
      if (event) {
        event.preventDefault()
      }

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

      // Track workout start
      // trackWorkoutProgress(workout.id, 'start')
    },
    [activateSelection, steps, chatWithLibrarian, startChat]
  )

  const handleVideoEvent = useCallback(
    async (event: VideoPlayerEvent) => {
      if (preview) {
        return
      }
      if (!currentStep) {
        return
      }

      const ytVideoId = currentStep.youtubeId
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
            workout_id: workout.id,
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
          // trackVideoInteraction(ytVideoId, 'start') // not sent; guard below
          break
        case '25':
          await postOnce('25')
          // trackVideoInteraction(ytVideoId, 'quarter', 25)
          break
        case '50':
          await postOnce('50')
          // trackVideoInteraction(ytVideoId, 'quarter', 50)
          break
        case '75':
          await postOnce('75')
          // trackVideoInteraction(ytVideoId, 'quarter', 75)
          break
        case 'complete':
          console.log('currentStep :: markComplete', currentStep)
          markComplete(currentStep.id)
          await postOnce('complete')
          // trackVideoInteraction(ytVideoId, 'complete', 100)
          // trackWorkoutProgress(workout.id, 'step_complete', currentStep.id)
          break
        default:
          break
      }
    },
    [currentStep, workout.id, preview]
  )

  useEffect(() => {
    if (steps.length == 1) {
      handleSetupSubmit()
    }
  }, [steps.length])

  if (!isStarted && steps.length > 1) {
    return (
      <form onSubmit={handleSetupSubmit} className="mx-auto max-w-3xl py-12">
        <StepSelector
          steps={steps}
          onChange={toggleSelection}
          includeChatWithLibrarian={!!librarianAgentId}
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
            {currentStep?.videoTitle ?? playlist?.title ?? ''}
          </h4>
        </div>
        <VideoPlayer
          title={currentStep?.videoTitle ?? playlist?.title ?? ''}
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
              <Text
                className={`text-sm text-slate-700 dark:text-slate-300 ${descriptionState.expanded ? '' : 'line-clamp-2'}`}
              >
                {descriptionState.content}
              </Text>
              {descriptionState.content.length > 160 && (
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    className="mt-2 px-8 text-[.7rem] font-medium text-slate-400 hover:text-slate-500 dark:text-slate-400 dark:hover:text-slate-300"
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
              <div
                key={step.id}
                className={`px-4 py-2 transition ${getStepCardClasses(step)}`}
                onClick={() => {
                  if (allowStepClick && step.isSelected) {
                    clickStep(step.id)
                  }
                }}
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 font-semibold">
                    {step.isCompleted && !preview && (
                      <CheckIcon className="h-4 w-4 text-green-600" aria-hidden="true" />
                    )}
                    {step.isCurrent && !step.isCompleted && !preview && (
                      <PlayIcon className="text-blue-00 h-5 w-5" aria-hidden="true" />
                    )}
                    {!step.isSelected && <NoSymbolIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />}
                    {step.isSelected && !step.isCompleted && !step.isCurrent && !preview && (
                      <PlayIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                    )}
                    {`${index + 1}. ${step.videoTitle}`}
                  </div>
                  {/* <div className="text-xs text-gray-400">{step.videoDescription}</div> */}
                </div>
              </div>
            ))}

            {!preview && chatWithLibrarian && (
              <div
                className={`px-4 py-2 transition ${getStepCardClasses()}`}
                onClick={() => {
                  if (allowStepClick) {
                    startChat()
                  }
                }}
              >
                <div className="flex flex-col gap-1">
                  <div className="relative">
                    <div className="flex items-center gap-2 font-semibold">
                      <ChatBubbleLeftIcon className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                      {`${steps.length + 1}. Chat with Librarian`}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      You'll have a chance to reflect or ask questions with our friendly Librarian after your last step.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {!preview && hasCompletedSession && !chatWithLibrarian && (
            <Card className="mt-6 border border-green-200 bg-green-50 p-5 text-center dark:border-green-700 dark:bg-green-900/30">
              <Text className="text-lg font-semibold text-green-700">Beautiful work! You completed this session.</Text>
            </Card>
          )}
        </section>
      </div>
    </div>
  )
}
