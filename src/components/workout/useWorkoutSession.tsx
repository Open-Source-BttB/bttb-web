'use client'

import { useCallback, useState } from 'react'
import { WorkoutStep } from './types'

export function useWorkoutSession(initialSteps: WorkoutStep[]) {
  const [steps, setSteps] = useState<WorkoutStep[]>(initialSteps)

  const toggleSelection = useCallback((stepId: string, checked: boolean) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.videoId === stepId
          ? {
              ...step,
              isSelected: checked,
            }
          : step
      )
    )
  }, [])

  const activateSelection = useCallback(() => {
    setSteps((prev) => {
      const selected = prev.filter((step) => step.isSelected)
      return prev.map((step) => ({
        ...step,
        isCompleted: false,
        isSelected: true,
        isCurrent: selected.length > 0 && step.videoId === selected[0].videoId,
      }))
    })
  }, [])

  const moveToNext = useCallback((draft: WorkoutStep[]) => {
    const remaining = draft.filter((step) => !step.isCompleted && step.isSelected)
    const next = remaining[0]
    draft.forEach((step) => {
      step.isCurrent = Boolean(next && step.videoId === next.videoId && step.isSelected)
    })
  }, [])

  const markComplete = useCallback(
    (stepId: string) => {
      setSteps((prev) => {
        const draft = prev.map((step) => ({ ...step }))
        const index = draft.findIndex((step) => step.videoId === stepId)
        if (index === -1) {
          return prev
        }

        draft[index].isCompleted = true
        draft[index].isCurrent = false
        moveToNext(draft)
        return draft
      })
    },
    [moveToNext]
  )

  const markSkipped = useCallback(
    (stepId: string) => {
      setSteps((prev) => {
        const draft = prev.map((step) => ({ ...step }))
        const index = draft.findIndex((step) => step.videoId === stepId)
        if (index === -1) {
          return prev
        }

        draft[index].isSelected = false
        draft[index].isCurrent = false
        moveToNext(draft)
        return draft
      })
    },
    [moveToNext]
  )

  return {
    steps,
    toggleSelection,
    activateSelection,
    markComplete,
    markSkipped,
  }
}
