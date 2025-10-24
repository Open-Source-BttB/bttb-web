import { Playlist, Video, WorkoutPlan, WorkoutStep } from '@/components/workout/types'
import { api } from './api'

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
  getWorkoutPlan: async (day: string | null): Promise<Partial<WorkoutPlan>> => {
    const targetDay = day ?? 'today'
    try {
      const response = await api.get<Partial<WorkoutPlan>>(`/workout/${targetDay}`)
      response.steps = buildWorkoutSteps(response.playlist as Playlist)
      console.log('workout plan', response)
      return response as WorkoutPlan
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
}
