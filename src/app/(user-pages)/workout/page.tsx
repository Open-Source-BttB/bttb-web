import Workout from '@/components/workout/Workout'
import { fetchWorkoutData } from '@/data/workout'

interface WorkoutPageProps {
  searchParams?: {
    day?: string
  }
}

export default async function WorkoutPage({ searchParams }: WorkoutPageProps) {
  const day = searchParams?.day

  let plan

  try {
    plan = await fetchWorkoutData(day)
  } catch (error) {
    console.error('Failed to load workout data:', error)
    throw new Error('Failed to load workout data')
  }

  return (
    <div className="max-w-ful mx-auto sm:max-w-2xl">
      <Workout plan={plan} />
    </div>
  )
}
