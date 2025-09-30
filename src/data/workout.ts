import { Playlist, Video, Workout, WorkoutPlan, WorkoutStep } from '@/components/workout/types'

const YOUTUBE_BASE_URL = 'https://www.youtube.com/watch?v='

export const mockPlaylists: Playlist[] = [
  {
    id: 'playlist-morning-ritual',
    ytid: 'PL_MORNING_RITUAL',
    title: 'Morning Ritual Reset',
    description: 'Gentle start to center breath and intention',
    videos: [
      {
        id: 'video-breath-ignite',
        ytid: '3jra21vcRzc',
        playlist_id: 'playlist-morning-ritual',
        title: 'Know Your Bible: Revelation - Day 10',
        description: 'Five minute breathing to energize your morning',
        thumbnail_url: 'https://img.youtube.com/vi/3jra21vcRzc/hqdefault.jpg',
        duration: 300,
        order_index: 0,
      },
      {
        id: 'video-intention-journal',
        ytid: 'SuJzJYkjUos',
        playlist_id: 'playlist-morning-ritual',
        title: 'I Actually Need Jesus - Worry',
        description: 'Guided journaling to set a mindful intention',
        thumbnail_url: 'https://img.youtube.com/vi/SuJzJYkjUos/hqdefault.jpg',
        duration: 420,
        order_index: 1,
      },
      {
        id: 'video-sunrise-stretch',
        ytid: 'Z0NqnyqM28Y',
        playlist_id: 'playlist-morning-ritual',
        title: 'When Worry and Fear Attack - Win Today',
        description: 'Slow movement to activate and align the body',
        thumbnail_url: 'https://img.youtube.com/vi/Z0NqnyqM28Y/hqdefault.jpg',
        duration: 540,
        order_index: 2,
      },
    ],
  },
  {
    id: 'playlist-focus-flow',
    ytid: 'PL_FOCUS_FLOW',
    title: 'Mindful Focus Flow',
    description: 'Midday reset to sustain clarity and focus',
    videos: [
      {
        id: 'video-posture-reset',
        ytid: 'PostureReset11',
        playlist_id: 'playlist-focus-flow',
        title: 'Posture Reset',
        description: 'Gentle alignment to release midday tension',
        thumbnail_url: 'https://img.youtube.com/vi/PostureReset11/hqdefault.jpg',
        duration: 360,
        order_index: 0,
      },
      {
        id: 'video-focus-breath',
        ytid: 'FocusBreath12',
        playlist_id: 'playlist-focus-flow',
        title: 'Focus Breath',
        description: 'Box breathing pattern to steady attention',
        thumbnail_url: 'https://img.youtube.com/vi/FocusBreath12/hqdefault.jpg',
        duration: 240,
        order_index: 1,
      },
      {
        id: 'video-creative-visual',
        ytid: 'CreativeVisual13',
        playlist_id: 'playlist-focus-flow',
        title: 'Creative Visualization',
        description: 'Guided imagery to unlock problem solving',
        thumbnail_url: 'https://img.youtube.com/vi/CreativeVisual13/hqdefault.jpg',
        duration: 480,
        order_index: 2,
      },
    ],
  },
  {
    id: 'playlist-evening-calm',
    ytid: 'PL_EVENING_CALM',
    title: 'Evening Wind Down',
    description: 'Reflective close to release stress and restore rest',
    videos: [
      {
        id: 'video-gratitude-scan',
        ytid: 'GratitudeScan21',
        playlist_id: 'playlist-evening-calm',
        title: 'Gratitude Scan',
        description: 'Body scan with gratitude prompts for the day',
        thumbnail_url: 'https://img.youtube.com/vi/GratitudeScan21/hqdefault.jpg',
        duration: 420,
        order_index: 0,
      },
      {
        id: 'video-restorative-breath',
        ytid: 'RestorativeBreath22',
        playlist_id: 'playlist-evening-calm',
        title: 'Restorative Breath',
        description: 'Elongated exhale pattern to calm the mind',
        thumbnail_url: 'https://img.youtube.com/vi/RestorativeBreath22/hqdefault.jpg',
        duration: 600,
        order_index: 1,
      },
      {
        id: 'video-moonlight-reflect',
        ytid: 'MoonlightReflect23',
        playlist_id: 'playlist-evening-calm',
        title: 'Moonlight Reflection',
        description: 'Guided reflection to close the evening with ease',
        thumbnail_url: 'https://img.youtube.com/vi/MoonlightReflect23/hqdefault.jpg',
        duration: 540,
        order_index: 2,
      },
    ],
  },
]

export const mockWorkouts: Workout[] = [
  {
    id: 'workout-2025-09-28',
    name: 'Morning Ritual Reset',
    description: 'A grounding start that balances breath and intention',
    playlist_id: 'playlist-morning-ritual',
    day: '2025-09-28',
  },
  {
    id: 'workout-2025-09-29',
    name: 'Mindful Focus Flow',
    description: 'Quick midday reset to sharpen clarity and creativity',
    playlist_id: 'playlist-focus-flow',
    day: '2025-09-29',
  },
  {
    id: 'workout-2025-09-30',
    name: 'Evening Wind Down',
    description: 'Restful practice to release the day and invite calm',
    playlist_id: 'playlist-evening-calm',
    day: '2025-09-30',
  },
]

const playlistIndex = mockPlaylists.reduce<Record<string, Playlist>>((index, playlist) => {
  index[playlist.id] = playlist
  return index
}, {})

const toVideoUrl = (ytid: string) => `${YOUTUBE_BASE_URL}${ytid}`

const buildWorkoutSteps = (playlist: Playlist): WorkoutStep[] => {
  const sortedVideos: Video[] = [...playlist.videos].sort((videoA, videoB) => videoA.order_index - videoB.order_index)

  return sortedVideos.map((video, index) => ({
    videoId: video.id,
    youtubeId: video.ytid,
    videoTitle: video.title,
    videoDescription: video.description,
    isCompleted: false,
    isSelected: true,
    isCurrent: index === 0,
  }))
}

export const mockWorkoutStepsById = mockWorkouts.reduce<Record<string, WorkoutStep[]>>((index, workout) => {
  const playlist = playlistIndex[workout.playlist_id]
  if (!playlist) {
    return index
  }

  index[workout.id] = buildWorkoutSteps(playlist)
  return index
}, {})

const sleep = async (delay: number) => new Promise((resolve) => setTimeout(resolve, delay))

export const getDefaultWorkoutDay = () => {
  if (mockWorkouts.length === 0) {
    throw new Error('No workouts scheduled')
  }

  return mockWorkouts[0].day
}

export const fetchWorkoutData = async (day?: string): Promise<WorkoutPlan> => {
  await sleep(200)

  const targetDay = day ?? getDefaultWorkoutDay()
  const workout = mockWorkouts.find((item) => item.day === targetDay)

  if (!workout) {
    throw new Error('Workout not found')
  }

  const playlist = playlistIndex[workout.playlist_id]

  if (!playlist) {
    throw new Error('Playlist not found')
  }

  return {
    workout,
    playlist,
    steps: buildWorkoutSteps(playlist),
  }
}
