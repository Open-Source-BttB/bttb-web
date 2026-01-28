/**
 * Shared YouTube IFrame API utilities and types
 */

export interface YoutubePlayer {
  playVideo: () => void
  pauseVideo: () => void
  mute: () => void
  unMute: () => void
  setVolume: (volume: number) => void
  getDuration: () => number
  getCurrentTime: () => number
  getPlayerState: () => number
  loadVideoById: (opts: { videoId: string }) => void
  addEventListener: (type: string, listener: (event: any) => void) => void
  destroy: () => void
}

export interface YoutubePlayerEvents {
  onReady?: (event: { target: YoutubePlayer }) => void
  onStateChange?: (event: { target: YoutubePlayer; data: number }) => void
}

export interface YoutubePlayerOptions {
  videoId: string
  playerVars?: Record<string, unknown>
  events?: YoutubePlayerEvents
}

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void
    YT?: {
      Player: new (element: HTMLElement | string, options: YoutubePlayerOptions) => YoutubePlayer
      PlayerState?: {
        UNSTARTED: -1
        ENDED: 0
        PLAYING: 1
        PAUSED: 2
        BUFFERING: 3
        CUED: 5
      }
    }
  }
}

const YT_SRC = 'https://www.youtube.com/iframe_api'
const YT_SCRIPT_ID = 'youtube-iframe-api'

let scriptLoadPromise: Promise<void> | null = null

/**
 * Ensures the YouTube IFrame API script is loaded
 * This function is safe to call multiple times and will reuse the same promise
 * @returns Promise that resolves when the YouTube API is ready
 */
export function ensureYoutubeScript(): Promise<void> {
  // If API is already available, resolve immediately
  if (window.YT?.Player) {
    return Promise.resolve()
  }

  // If script is already loading, return the existing promise
  if (scriptLoadPromise) {
    return scriptLoadPromise
  }

  // Check if script tag already exists
  const existingScript = document.getElementById(YT_SCRIPT_ID)
  if (existingScript) {
    scriptLoadPromise = new Promise<void>((resolve) => {
      // If YT is already available, resolve immediately
      if (window.YT?.Player) {
        resolve()
        return
      }

      // Otherwise wait for the callback
      const originalCallback = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        originalCallback?.()
        resolve()
      }
    })
    return scriptLoadPromise
  }

  // Create new script tag and load it
  scriptLoadPromise = new Promise<void>((resolve) => {
    const tag = document.createElement('script')
    tag.id = YT_SCRIPT_ID
    tag.src = YT_SRC
    tag.async = true
    document.body.appendChild(tag)

    const originalCallback = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      originalCallback?.()
      resolve()
    }
  })

  return scriptLoadPromise
}

/**
 * YouTube Player State constants
 */
export const YOUTUBE_PLAYER_STATE = {
  UNSTARTED: -1,
  ENDED: 0,
  PLAYING: 1,
  PAUSED: 2,
  BUFFERING: 3,
  CUED: 5,
} as const

// YouTube ID extraction pattern
// This pattern can be changed later to match different formats
// Supports:
// - Plain: "YouTube ID: lTXDDTNLBoo"
// - Markdown bold: "**YouTube ID:** lTXDDTNLBoo" or "__YouTube ID:__ lTXDDTNLBoo"
// - Markdown italic: "*YouTube ID:* lTXDDTNLBoo" or "_YouTube ID:_ lTXDDTNLBoo"
// - In lists: "- **YouTube ID:** lTXDDTNLBoo" or "* **YouTube ID:** lTXDDTNLBoo" or "1. **YouTube ID:** lTXDDTNLBoo"
// - Duplicate label: "* **YouTube ID:** YouTube ID: lTXDDTNLBoo"
// The pattern matches optional list markers (-, *, +, or numbered) followed by optional markdown formatting
// When in a list, captures the entire list item line (including marker) for removal
export const YOUTUBE_ID_PATTERN =
  /(?:^|\n)?\s*(?:[-*+]|\d+\.)?\s*(?:\*\*|__|\*|_)?YouTube ID:(?:\*\*|__|\*|_)?\s*(?:YouTube ID:\s*)?([a-zA-Z0-9_-]{11})\b\s*(?:\n|$)/

export const YOUTUBE_ID_INLINE_PATTERN =
  /(?:\*\*|__|\*|_)?YouTube ID:(?:\*\*|__|\*|_)?\s*(?:YouTube ID:\s*)?[a-zA-Z0-9_-]{11}\b/gi

// i want to create a youtube id pattern that matches a youtube url like this: https://www.youtube.com/watch?v=lTXDDTNLBoo
// export const YOUTUBE_ID_PATTERN =
//   /(?:^|\n)(?:(?:\s*[-*+]|\s*\d+\.)\s*)?(?:\*\*|__|\*|_)?YouTube ID:(?:\*\*|__|\*|_)?\s*([a-zA-Z0-9_-]{11})(?:\s*\n|$)/im

/**
 * Extracts YouTube video IDs from text using the configured pattern
 * Handles both plain text and markdown formatted text (bold, italic)
 * @param text - The text to search for YouTube IDs
 * @returns Array of YouTube video IDs found in the text
 */
export function extractYouTubeIds(text: string): string[] {
  const matches = text.matchAll(new RegExp(YOUTUBE_ID_PATTERN, 'gim'))
  const ids: string[] = []
  for (const match of matches) {
    if (match[1]) {
      ids.push(match[1])
    }
  }
  return ids
}

/**
 * Splits text into segments, separating YouTube ID patterns from regular text
 * Returns an array of segments with type 'text' or 'youtube' and their content
 * @param text - The text to process
 * @returns Array of segments with { type: 'text' | 'youtube', content: string, videoId?: string }
 */
export interface TextSegment {
  type: 'text' | 'youtube'
  content: string
  videoId?: string
}

export function splitTextByYouTubeIds(text: string): TextSegment[] {
  const segments: TextSegment[] = []
  const pattern = new RegExp(YOUTUBE_ID_PATTERN, 'gim')
  let lastIndex = 0
  let match

  while ((match = pattern.exec(text)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      const textSegment = text.substring(lastIndex, match.index)
      if (textSegment.trim()) {
        segments.push({ type: 'text', content: textSegment })
      }
    }

    // Add YouTube ID segment
    // match[0] includes the entire line with list marker, so we remove it completely
    if (match[1]) {
      segments.push({
        type: 'youtube',
        content: match[0], // Full match including list marker and "YouTube ID:" part
        videoId: match[1], // Just the video ID
      })
    }

    lastIndex = pattern.lastIndex
  }

  // Add remaining text after last match
  if (lastIndex < text.length) {
    const textSegment = text.substring(lastIndex)
    if (textSegment.trim()) {
      segments.push({ type: 'text', content: textSegment })
    }
  }

  // If no matches found, return the whole text as a single segment
  if (segments.length === 0) {
    segments.push({ type: 'text', content: text })
  }

  return segments
}

export function stripYouTubeIdsForSpeech(text: string): string {
  if (!text.trim()) return ''
  const segments = splitTextByYouTubeIds(text)
  const textOnly = segments
    .filter((segment) => segment.type === 'text')
    .map((segment) => segment.content)
    .join(' ')
  return textOnly
    .replace(YOUTUBE_ID_INLINE_PATTERN, '')
    .replace(/(?:^|\s)[-*+]\s+(?=\S)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
