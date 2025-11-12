// Playlist:  this type is how is coming from DB
export type Playlist = {
  id: string
  ytid: string
  title: string
  description: string
  videos: Video[]
}

// Video: this type is how is coming from DB
export type Video = {
  id: string
  ytid: string
  playlist_id: string
  title: string
  description: string
  thumbnail_url: string
  duration: number
  order_index: number
}

// Workout: this type is how is coming from DB
export type Workout = {
  id: string
  name: string
  description: string
  uname: string
  playlist_id: string
  playlist_title: string
  day: string // yyyy-mm-dd
}

// WorkoutStep: this type is build on UI based on Workout -> Playlist -> Video
export type WorkoutStep = {
  id: string
  youtubeId: string
  videoTitle: string
  videoDescription: string
  isCompleted: boolean
  isSelected: boolean
  isCurrent: boolean
}

export type WorkoutPlan = {
  workout: Workout
  playlist?: Playlist
  steps: WorkoutStep[]
  agent_id: string
}
