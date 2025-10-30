'use client'

import { WorkoutAPI } from '@/lib/api/workout.api'
import { Button, Field, Input, Label, Text } from '@/ui-kit'
import { useMemo, useState } from 'react'

export default function WorkoutImportPage() {
  const [playlistId, setPlaylistId] = useState('')
  const [workoutName, setWorkoutName] = useState('')
  const [date, setDate] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const isDisabled = useMemo(() => {
    return !playlistId.trim() || !workoutName.trim() || !date
  }, [playlistId, workoutName, date])

  async function handleProcessAndAssign() {
    setIsLoading(true)
    setStatus(null)
    setError(null)
    try {
      const processedId = await WorkoutAPI.processYoutubePlaylist(playlistId.trim())
      await WorkoutAPI.assignWorkoutToDate(date, {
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
      <h1 className="mb-4 text-xl font-semibold text-slate-900 dark:text-slate-100">
        Import YouTube Playlist & Assign Workout
      </h1>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Field>
          <Label>Playlist ID</Label>
          <Input
            value={playlistId}
            onChange={(e) => setPlaylistId(e.target.value)}
            placeholder="PL7SX6GaWeL8Qa-E5ROMDceT95NqN3nLSK"
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field>
            <Label>Workout Name</Label>
            <Input value={workoutName} onChange={(e) => setWorkoutName(e.target.value)} placeholder="Workout 1" />
          </Field>

          <Field>
            <Label>Workout Date</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>

        {error ? <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text> : null}
        {status ? <Text className="text-sm text-green-600 dark:text-green-400">{status}</Text> : null}

        <div className="pt-2">
          <Button onClick={handleProcessAndAssign} disabled={isDisabled || isLoading}>
            {isLoading ? 'Processing…' : 'Process & Assign'}
          </Button>
        </div>
      </div>
    </div>
  )
}
