'use client'

import { useCallback, useEffect, useState } from 'react'
import { WorkoutStep } from './types'

export function useWorkoutSession(initialSteps: WorkoutStep[]) {
  const [steps, setSteps] = useState<WorkoutStep[]>(initialSteps)

  const moveToNextFromIndex = useCallback((draft: WorkoutStep[], startIndex: number) => {
    const next = draft.slice(startIndex + 1).find((step) => !step.isCompleted && step.isSelected)
    draft.forEach((step) => {
      step.isCurrent = Boolean(next && step.id === next.id)
    })
  }, [])

  // Reset internal steps whenever the provided initialSteps reference changes
  useEffect(() => {
    setSteps(initialSteps)
  }, [initialSteps])

  const toggleSelection = useCallback(
    (stepId: string, checked: boolean) => {
      setSteps((prev) =>
        prev.map((step) =>
          step.id === stepId
            ? {
                ...step,
                isSelected: checked,
              }
            : step
        )
      )
    },
    [moveToNextFromIndex]
  )

  const activateSelection = useCallback(() => {
    setSteps((prev) => {
      const selected = prev.filter((step) => step.isSelected)
      const nextId = selected.length > 0 ? selected[0].id : null
      return prev.map((step) => ({
        ...step,
        isCompleted: false,
        isCurrent: Boolean(nextId && step.id === nextId),
      }))
    })
  }, [])

  const clickStep = useCallback((stepId: string) => {
    setSteps((prev) => {
      return prev.map((step) => ({
        ...step,
        isCurrent: step.id === stepId,
      }))
    })
  }, [])

  const markComplete = useCallback((stepId: string) => {
    setSteps((prev) => {
      const index = prev.findIndex((step) => step.id === stepId)
      if (index === -1) {
        return prev
      }

      prev[index].isCompleted = true
      prev[index].isCurrent = false
      moveToNextFromIndex(prev, index)
      // return a new array with the updated step
      return [...prev]
    })
  }, [])

  return {
    steps,
    toggleSelection,
    activateSelection,
    markComplete,
    clickStep,
  }
}
