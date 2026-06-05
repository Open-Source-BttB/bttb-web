import { ChatAPI } from '@/api/chat.api'
import { PublicAPI } from '@/lib/api/public.api'

export interface TTSQueueConfig {
  agentId: string
  bufferTargetSec: number
  bufferMinSec: number
  crossfadeMs: number
  isPublicChat?: boolean
}

interface AudioChunk {
  id: string
  text: string
  url?: string
  durationMs?: number
  status: 'pending' | 'ready' | 'error'
}

export class TTSQueue {
  private cfg: TTSQueueConfig
  private audioEl: HTMLAudioElement
  private queue: AudioChunk[] = []
  private playing = false
  private destroyed = false
  private pendingTexts: string[] = []
  private inFlight = false
  private lastFetchAt = 0
  private fetchCoolDownMs = 700
  private userPaused = false

  constructor(audioEl: HTMLAudioElement, cfg: TTSQueueConfig) {
    this.audioEl = audioEl
    this.cfg = cfg
    this.audioEl.addEventListener('ended', this.onEnded)
    this.audioEl.addEventListener('timeupdate', this.onTimeUpdate)
  }

  start() {
    this.playing = true
    // Ensure we begin fetching if there is pending text and nothing is playing yet
    this.tryRefill()
    this.kick()
  }

  stop() {
    this.playing = false
    try {
      this.audioEl.pause()
      if (this.audioEl.hasAttribute('src')) this.audioEl.removeAttribute('src')
      this.audioEl.load?.()
    } catch {}
  }

  destroy() {
    this.destroyed = true
    this.stop()
    this.audioEl.removeEventListener('ended', this.onEnded)
    this.audioEl.removeEventListener('timeupdate', this.onTimeUpdate)
    this.clear()
  }

  clear() {
    for (const c of this.queue) {
      if (c.url) {
        try {
          URL.revokeObjectURL(c.url)
        } catch {}
      }
    }
    this.queue = []
    this.pendingTexts = []
  }

  bufferedSeconds(): number {
    return (
      this.queue.filter((c) => c.status === 'ready' && c.durationMs).reduce((acc, c) => acc + (c.durationMs || 0), 0) /
      1000
    )
  }

  cancelAll() {
    try {
      this.audioEl.pause()
      if (this.audioEl.hasAttribute('src')) this.audioEl.removeAttribute('src')
      this.audioEl.load?.()
    } catch {}
    this.inFlight = false
    this.clear()
  }

  pushPending(text: string) {
    if (this.destroyed) return
    const t = text.trim()
    if (!t) return
    this.pendingTexts.push(t)
    // If nothing is currently playing and user didn't pause, kick off fetching
    if (!this.userPaused && !this.inFlight && (!this.audioEl.src || this.audioEl.paused)) {
      this.tryRefill()
    }
  }

  private async fetchNext() {
    if (this.inFlight || this.destroyed || this.userPaused) return
    const nextText = this.pendingTexts.shift()
    if (!nextText) return
    this.inFlight = true
    const id = Math.random().toString(36).slice(2)
    const chunk: AudioChunk = { id, text: nextText, status: 'pending' }
    this.queue.push(chunk)
    try {
      const fetchTTS = this.cfg.isPublicChat ? PublicAPI.textToSpeech : ChatAPI.textToSpeech
      const blob = (await fetchTTS({ agent_id: this.cfg.agentId, text: nextText })) as Blob
      if (this.destroyed) return
      const url = URL.createObjectURL(blob)
      // naive duration estimate: 180 wpm -> 3 wps
      const seconds = Math.max(1, Math.ceil(nextText.split(/\s+/).length / 3))
      chunk.url = url
      chunk.durationMs = seconds * 1000
      chunk.status = 'ready'
      this.kick()
    } catch {
      chunk.status = 'error'
    } finally {
      this.inFlight = false
    }
  }

  private currentRemainingSeconds(): number {
    try {
      const d = this.audioEl.duration
      const t = this.audioEl.currentTime
      if (!isFinite(d) || d <= 0) return 0
      return Math.max(0, d - t)
    } catch {
      return 0
    }
  }

  private tryRefill() {
    if (this.destroyed) return
    if (this.userPaused) return
    const now = Date.now()
    if (now - this.lastFetchAt < this.fetchCoolDownMs) return
    const remaining = this.currentRemainingSeconds()
    const buffered = this.bufferedSeconds()
    // Avoid overfilling beyond target
    if (buffered >= this.cfg.bufferTargetSec) return
    // Refill only when we are within the minimum buffer threshold
    if (remaining + buffered < this.cfg.bufferMinSec) {
      this.lastFetchAt = now
      void this.fetchNext()
    }
  }

  private kick = () => {
    if (!this.playing || this.destroyed) return
    if (!this.audioEl.src || this.audioEl.ended || this.audioEl.paused) {
      const next = this.queue.find((c) => c.status === 'ready')
      if (next && next.url) {
        this.audioEl.src = next.url
        this.audioEl.play().catch(() => {})
        // remove after starting
        this.queue = this.queue.filter((c) => c.id !== next.id)
        // Let timeupdate/ended drive refills to avoid aggressive prefetch
      } else {
        // No ready chunk; if we have pending text and are allowed, attempt to fetch
        this.tryRefill()
      }
    }
  }

  private onEnded = () => {
    this.kick()
    this.tryRefill()
  }

  private onTimeUpdate = () => {
    this.tryRefill()
  }

  isPlaying(): boolean {
    try {
      return !!this.audioEl.src && !this.audioEl.paused && !this.audioEl.ended
    } catch {
      return false
    }
  }

  pause() {
    try {
      this.userPaused = true
      this.audioEl.pause()
    } catch {}
  }

  resume() {
    try {
      this.userPaused = false
      // Attempt to resume current audio if present; otherwise fetch next
      if (this.audioEl.src) {
        this.audioEl.play().catch(() => {})
      }
      this.tryRefill()
    } catch {}
  }
}
