'use client'

import { Card } from '@/components/ui'
import { WorkoutAPI } from '@/lib/api/workout.api'
import { Button, Field, Heading, Input, Label, Text } from '@/ui-kit'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

export default function AssignWorkoutPage({ params }: { params: { day: string } }) {
  const { day } = params
  const router = useRouter()

  const [playlistId, setPlaylistId] = useState('')
  const [workoutName, setWorkoutName] = useState(`Workout ${day}`)
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const isDisabled = useMemo(() => {
    return !playlistId.trim() || !workoutName.trim()
  }, [playlistId, workoutName])

  async function handleProcessAndAssign() {
    setIsLoading(true)
    setStatus(null)
    setError(null)
    try {
      const processedId = await WorkoutAPI.processYoutubePlaylist(playlistId.trim())
      await WorkoutAPI.assignWorkoutToDate(day, {
        name: workoutName.trim(),
        wyt_playlist_id: processedId,
      })
      setStatus('Workout assigned successfully')
    } catch (err: any) {
      setError(err?.message || 'Failed to process playlist or assign workout')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <Heading level={2} className="mb-4 text-xl font-semibold text-slate-900 dark:text-slate-100">
        Assign Workout for {day}
      </Heading>

      <Card className="space-y-4 p-6">
        <Field>
          <Label>Date</Label>
          <Input value={day} readOnly />
        </Field>

        <Field>
          <Label>Workout Name</Label>
          <Input value={workoutName} onChange={(e) => setWorkoutName(e.target.value)} placeholder="Workout name" />
        </Field>

        <Field>
          <Label>YouTube Playlist ID</Label>
          <Input
            value={playlistId}
            onChange={(e) => setPlaylistId(e.target.value)}
            placeholder="PL7SX6GaWeL8Qa-E5ROMDceT95NqN3nLSK"
          />
        </Field>

        {error ? <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text> : null}
        {status ? <Text className="text-sm text-green-600 dark:text-green-400">{status}</Text> : null}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button onClick={handleProcessAndAssign} disabled={isDisabled || isLoading}>
            {isLoading ? 'Processing…' : 'Process & Assign'}
          </Button>
        </div>
      </Card>

      {status && (
        <div className="mt-4 flex items-center justify-end gap-2">
          <Link
            href={`/workout?day=${day}`}
            className="rounded-md bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-800 focus:ring-2 focus:ring-slate-400 focus:outline-none dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white/90"
          >
            Open workout
          </Link>
          <Link
            href="/admin/workouts"
            className="rounded-md border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:ring-2 focus:ring-slate-400 focus:outline-none dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Back to schedule
          </Link>
        </div>
      )}
    </div>
  )
}
