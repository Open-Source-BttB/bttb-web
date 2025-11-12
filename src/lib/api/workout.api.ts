import { Playlist, Video, Workout, WorkoutPlan, WorkoutStep } from '@/components/workout/types'
import { api } from './api'

type WorkoutListResponse = {
  items: Workout[]
  limit: number
  offset: number
  total: number
}

const buildWorkoutSteps = (playlist: Playlist): WorkoutStep[] => {
  const sortedVideos: Video[] = [...playlist.videos].sort((videoA, videoB) => videoA.order_index - videoB.order_index)

  return sortedVideos.map((video, index) => ({
    id: video.id,
    youtubeId: video.ytid,
    videoTitle: video.title,
    videoDescription: video.description,
    isCompleted: false,
    isSelected: true,
    isCurrent: index === 0,
  }))
}

export const WorkoutAPI = {
  /**
   * Paged list with offset/limit.
   */
  listWorkoutsPaged: async (params?: {
    offset?: number
    limit?: number
    order?: 'asc' | 'desc'
  }): Promise<WorkoutListResponse> => {
    try {
      const search = new URLSearchParams()
      if (params?.offset != null) search.set('offset', String(params.offset))
      if (params?.limit != null) search.set('limit', String(params.limit))
      if (params?.order) search.set('order', params.order)
      const qs = search.toString()
      const url = qs ? `/workouts?${qs}` : '/workouts'
      const res = await api.get<WorkoutListResponse>(url)
      return res
    } catch (error) {
      console.error('Error listing workouts (paged):', error)
      throw error
    }
  },

  listWorkouts: async (): Promise<Workout[]> => {
    try {
      const res = await api.get<WorkoutListResponse>('/workouts')
      return res.items
    } catch (error) {
      console.error('Error listing workouts:', error)
      throw error
    }
  },

  getWorkoutPlan: async (day: string | null, strict = false): Promise<Partial<WorkoutPlan>> => {
    const targetDay = day ?? 'today'
    const url = strict ? `/workout/${targetDay}?strict=true` : `/workout/${targetDay}`
    try {
      const response = await api.get<Partial<WorkoutPlan>>(url)
      if (response.playlist) {
        response.steps = buildWorkoutSteps(response.playlist)
      }
      console.log('workout plan', response)
      return response
    } catch (error) {
      console.error('Error getting workout plan:', {
        targetDay,
        error,
      })
      throw error
    }
  },

  postProgress: async (data: {
    workout_id: string
    yt_video_id: string
    event: 'start' | 'q_25' | 'q_50' | 'q_75' | 'complete'
  }): Promise<void> => {
    try {
      await api.post('/workout/progress', data)
    } catch (error) {
      console.error('Error posting workout progress:', {
        workoutId: data.workout_id,
        ytVideoId: data.yt_video_id,
        error,
      })
      throw error
    }
  },

  processYoutubePlaylist: async (playlistId: string): Promise<string> => {
    try {
      const res = await api.post<any>('/wytprocess', { playlist_id: playlistId })
      const id: string | undefined = res?.playlist?.id
      if (!id) {
        throw new Error('Invalid /wytprocess response: missing id')
      }
      return id
    } catch (error) {
      console.error('Error processing YouTube playlist:', { playlistId, error })
      throw error
    }
  },

  assignWorkoutToDate: async (date: string, data: { name: string; wyt_playlist_id?: string }): Promise<any> => {
    try {
      const res = await api.post<any>(`/workout/${date}`, data)
      return res
    } catch (error) {
      console.error('Error assigning workout to date:', { date, error })
      throw error
    }
  },
}
