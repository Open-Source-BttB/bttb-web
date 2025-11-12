import { SessionRestore } from '@/components/auth'
import { RetryButton } from '@/components/RetryButton'
import WorkoutSkeleton from '@/components/skeletons/workout-skeleton'
import { WorkoutPlan } from '@/components/workout/types'
import WorkoutComponent from '@/components/workout/workout-component'
import { WorkoutAPI } from '@/lib/api/workout.api'
import { AxiosError } from 'axios'
import { Suspense } from 'react'

interface WorkoutPageProps {
  searchParams?: {
    day?: string
  }
}

export default async function WorkoutPage({ searchParams }: WorkoutPageProps) {
  const day = searchParams?.day ?? null
  let plan: WorkoutPlan | null = null
  let unauthorized = false

  try {
    plan = (await WorkoutAPI.getWorkoutPlan(day)) as WorkoutPlan
  } catch (error) {
    if ((error as AxiosError)?.response?.status === 401) {
      unauthorized = true
    } else {
      return <RetryButton message={error instanceof Error ? error.message : 'Failed to load messages'} />
    }
  }

  if (unauthorized) {
    return (
      <>
        <WorkoutSkeleton />
        <SessionRestore />
      </>
    )
  }

  if (!plan) {
    return <div className="text-center text-slate-500 dark:text-slate-400">No plan found</div>
  }

  return (
    <div className="max-w-ful mx-auto sm:max-w-2xl">
      <Suspense fallback={<WorkoutSkeleton />}>
        <WorkoutComponent plan={plan} allowStepClick={true} />
      </Suspense>
    </div>
  )
}
