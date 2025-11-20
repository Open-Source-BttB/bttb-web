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

/**
 * Extracts YouTube playlist ID from various formats:
 * - Direct ID: "PLrAXtmRdnEQy6nuLMH7uL0u0vXGX5X5X5X"
 * - URL: "https://www.youtube.com/playlist?list=PLrAXtmRdnEQy6nuLMH7uL0u0vXGX5X5X5X"
 * - URL with video: "https://www.youtube.com/watch?v=VIDEO_ID&list=PLrAXtmRdnEQy6nuLMH7uL0u0vXGX5X5X5X"
 * @param input - Playlist ID or URL
 * @returns Extracted playlist ID or null
 */
function extractPlaylistId(input: string): string | null {
  // YouTube playlist IDs are typically 34 characters and start with specific prefixes
  // Common prefixes: PL (public), FL (favorites), UU (user uploads), OL (old), RD (radio), LL (liked)
  const playlistIdPattern = /^[A-Za-z0-9_-]{13,}$/
  const playlistPrefixes = ['PL', 'FL', 'UU', 'OL', 'RD', 'LL']

  // If it's already a valid playlist ID format
  if (playlistIdPattern.test(input)) {
    // Check if it starts with a known playlist prefix or is long enough to be a playlist ID
    if (playlistPrefixes.some((prefix) => input.startsWith(prefix)) || input.length >= 20) {
      return input
    }
  }

  try {
    const url = new URL(input)
    // Check for playlist parameter
    const listParam = url.searchParams.get('list')
    if (listParam && playlistIdPattern.test(listParam)) {
      return listParam
    }
  } catch {
    // Not a valid URL, might be just an ID
    if (
      playlistIdPattern.test(input) &&
      (playlistPrefixes.some((prefix) => input.startsWith(prefix)) || input.length >= 20)
    ) {
      return input
    }
  }

  return null
}

/**
 * Extracts YouTube video ID from various formats:
 * - Direct ID: "lTXDDTNLBoo" (11 characters)
 * - URL: "https://www.youtube.com/watch?v=lTXDDTNLBoo"
 * - Short URL: "https://youtu.be/lTXDDTNLBoo"
 * - Embed URL: "https://www.youtube.com/embed/lTXDDTNLBoo"
 * @param input - Video ID or URL
 * @returns Extracted video ID or null
 */
function extractVideoId(input: string): string | null {
  // If it's already a valid video ID (11 characters, alphanumeric + _ and -)
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return input
  }

  try {
    const url = new URL(input)

    // Check for v parameter (watch URL)
    const vParam = url.searchParams.get('v')
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
      return vParam
    }

    // Check for youtu.be short URL
    if (url.hostname === 'youtu.be' || url.hostname === 'www.youtu.be') {
      const pathId = url.pathname.slice(1) // Remove leading /
      if (/^[a-zA-Z0-9_-]{11}$/.test(pathId)) {
        return pathId
      }
    }

    // Check for embed URL
    if (url.pathname.startsWith('/embed/')) {
      const embedId = url.pathname.split('/embed/')[1]?.split('?')[0]
      if (embedId && /^[a-zA-Z0-9_-]{11}$/.test(embedId)) {
        return embedId
      }
    }
  } catch {
    // Not a valid URL, might be just an ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
      return input
    }
  }

  return null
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

  processYoutubePlaylist: async (input: string): Promise<string> => {
    try {
      // Try to extract playlist ID first
      const playlistId = extractPlaylistId(input)
      const videoId = extractVideoId(input)

      if (!playlistId && !videoId) {
        throw new Error('Invalid YouTube input: could not extract playlist ID or video ID')
      }

      const payload: { playlist_id?: string; video_id?: string } = {}
      if (playlistId) {
        payload.playlist_id = playlistId
      } else if (videoId) {
        payload.video_id = videoId
      }

      const res = await api.post<any>('/wytprocess', payload)
      const id: string | undefined = res?.playlist?.id
      if (!id) {
        throw new Error('Invalid /wytprocess response: missing id')
      }
      return id
    } catch (error) {
      console.error('Error processing YouTube playlist:', { input, error })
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
