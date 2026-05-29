'use client'

import { Card } from '@/components/ui'
import { Workout, WorkoutPlan } from '@/components/workout/types'
import WorkoutComponent from '@/components/workout/workout-component'
import { WorkoutAPI } from '@/lib/api/workout.api'
import { DateTimeUtils } from '@/lib/utils/date-time-utils'
import { Button, Heading, Input, Text, TextLink } from '@/ui-kit'
import { ArrowLeftIcon } from '@heroicons/react/16/solid'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

// NOTE: the upward loadNewer path is effectively inactive in practice because today always
// lands in page 0 (offset 0 ⇒ canLoadNewer = false) given future placeholders only span a few days.
// I hardened it the same way, but if we ever expect >14 future-dated placeholders
// (pushing today out of page 0), prepending would need scroll-anchor compensation —
// to be discussed and added if needed.

// Initialize Central Time utilities
const ct = new DateTimeUtils('America/Chicago')

// YouTube ID detection and URL helpers
function isVideoId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{11}$/.test(id)
}

function isPlaylistId(id: string): boolean {
  const playlistPrefixes = ['PL', 'FL', 'UU', 'OL', 'RD', 'LL']
  return (
    /^[A-Za-z0-9_-]{13,}$/.test(id) && (playlistPrefixes.some((prefix) => id.startsWith(prefix)) || id.length >= 20)
  )
}

function getYouTubeUrl(id: string): string {
  if (isVideoId(id)) {
    return `https://www.youtube.com/watch?v=${id}`
  } else if (isPlaylistId(id)) {
    return `https://www.youtube.com/playlist?list=${id}`
  }
  // Fallback: assume it's a playlist if it's not a valid video ID
  return `https://www.youtube.com/playlist?list=${id}`
}

interface YouTubeIdDisplayProps {
  previewPlan: WorkoutPlan | null
}

function YouTubeIdDisplay({ previewPlan }: YouTubeIdDisplayProps) {
  const displayYtid = previewPlan?.playlist?.ytid || previewPlan?.playlist?.videos?.[0]?.ytid
  if (!displayYtid) return null

  const youtubeUrl = getYouTubeUrl(displayYtid)

  return (
    <div className="p-2 text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
      <TextLink href={youtubeUrl} target="_blank" rel="noopener noreferrer">
        {youtubeUrl}
      </TextLink>
    </div>
  )
}

export default function AdminWorkoutsPage() {
  const [items, setItems] = useState<Workout[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [playlistUrl, setPlaylistUrl] = useState('')
  const [assignLoading, setAssignLoading] = useState(false)
  const [assignStatus, setAssignStatus] = useState<string | null>(null)
  const [assignError, setAssignError] = useState<string | null>(null)
  const [previewPlan, setPreviewPlan] = useState<WorkoutPlan | null>(null)
  const [startOffset, setStartOffset] = useState(0)
  const [canLoadNewer, setCanLoadNewer] = useState(false)
  const [canLoadOlder, setCanLoadOlder] = useState(true)
  const [loadingTop, setLoadingTop] = useState(false)
  const [loadingBottom, setLoadingBottom] = useState(false)
  const [initialPositioned, setInitialPositioned] = useState(false)
  const [scrollToIndex, setScrollToIndex] = useState<number | undefined>(undefined)
  const [scrollNonce, setScrollNonce] = useState(0)
  const [lastSelectedIndex, setLastSelectedIndex] = useState<number | null>(null)
  const [lastSelectedDay, setLastSelectedDay] = useState<string | null>(null)
  const [isMdUp, setIsMdUp] = useState(false)
  const loadingMoreRef = useRef(false)
  const PAGE = 14

  const todayYmd = useMemo(() => ct.getToday(), [])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const update = () => setIsMdUp(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // Try to center around today by scanning pages until a page contains today window
      let offset = 0
      let windowItems: Workout[] = []
      let found = false
      for (let guard = 0; guard < 20 && !found; guard++) {
        const page = await WorkoutAPI.listWorkoutsPaged({ offset, limit: PAGE, order: 'desc' })
        const items = page.items || []
        if (items.length === 0) break
        const normalizedPage = items.map((w) => ({
          ...w,
          day: ct.toYmd(ct.parseDay(w.day)),
        }))
        const first = normalizedPage[0]?.day
        const last = normalizedPage[normalizedPage.length - 1]?.day
        const pageHasToday = normalizedPage.some((w) => w.day === todayYmd) || (first >= todayYmd && last <= todayYmd)
        if (pageHasToday || items.length < PAGE) {
          windowItems = normalizedPage
          setStartOffset(offset)
          setCanLoadNewer(offset > 0)
          setCanLoadOlder(page.total ? offset + items.length < page.total : items.length === PAGE)
          found = true
          break
        }
        offset += PAGE
      }
      if (!found) {
        const res = await WorkoutAPI.listWorkoutsPaged({ offset: 0, limit: PAGE, order: 'desc' })
        windowItems = (res.items || []).map((w) => ({ ...w, day: ct.toYmd(ct.parseDay(w.day)) }))
        setStartOffset(0)
        setCanLoadNewer(false)
        setCanLoadOlder(res.total ? (res.items || []).length < res.total : (res.items || []).length === PAGE)
      }
      windowItems.sort((a, b) => (a.day > b.day ? -1 : a.day < b.day ? 1 : 0))
      setItems(windowItems)
    } catch (e: any) {
      setError(e?.message || 'Failed to load workouts')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // After first load, locate today's item, scroll to it, and select it
  useEffect(() => {
    if (initialPositioned) return
    if (items.length === 0) return
    const idx = items.findIndex((w) => w.day === todayYmd)

    const targetIndex = idx >= 0 ? idx : 0
    const targetDay = items[targetIndex]?.day ?? null
    if (targetDay) {
      setScrollToIndex(targetIndex)
      setScrollNonce((n) => n + 1)
      if (isMdUp) {
        setSelectedDay(targetDay)
        // If today has a playlist, pre-load its preview so the content panel renders the plan
        const targetWorkout = items[targetIndex]
        if (targetWorkout?.playlist_id) {
          ;(async () => {
            await loadPreview(targetDay)
          })()
        }
      } else {
        setSelectedDay(null)
      }
      setInitialPositioned(true)
    }
  }, [items, initialPositioned, todayYmd, isMdUp])

  // When returning to list on small screens, restore previous selection index and soft highlight
  useEffect(() => {
    if (selectedDay === null && typeof lastSelectedIndex === 'number') {
      setScrollToIndex(lastSelectedIndex)
      setScrollNonce((n) => n + 1)
    }
  }, [selectedDay, lastSelectedIndex])

  const addPlaceholder = async () => {
    if (adding) return
    setAdding(true)
    try {
      // compute next day after max(items.day, today) in Central Time
      const yesterday = ct.addDays(todayYmd, -1)
      const maxDay = items.reduce((max, it) => (it.day > max ? it.day : max), yesterday)
      const nextDay = ct.addDays(maxDay, 1)

      await WorkoutAPI.assignWorkoutToDate(nextDay, { name: `Workout ${nextDay}` })
      await load()
      // New placeholder appears at the top (index 0) in desc-sorted list
      setScrollToIndex(0)
      setScrollNonce((n) => n + 1)
      setLastSelectedIndex(0)
      lastSelectedIndexRef.current = 0
      setLastSelectedDay(nextDay)
      setSelectedDay(nextDay)
      setAssignStatus(null)
      setAssignError(null)
      setPreviewPlan(null)
    } catch (e: any) {
      setError(e?.message || 'Failed to add new day')
    } finally {
      setAdding(false)
    }
  }

  const isPast = (day: string) => ct.isPast(day)
  const isToday = (day: string) => ct.isToday(day)
  const isFuture = (day: string) => ct.isFuture(day)

  const loadPreview = async (day: string) => {
    try {
      const plan = (await WorkoutAPI.getWorkoutPlan(day, true)) as any
      if (!plan?.playlist || !plan?.steps) {
        setPreviewPlan(null)
        return
      }
      setPreviewPlan(plan)
    } catch {
      setPreviewPlan(null)
    }
  }

  const lastSelectedIndexRef = useRef<number | null>(null)
  const handleSelectDay = async (day: string) => {
    const idx = items.findIndex((w) => w.day === day)
    if (idx >= 0) {
      setLastSelectedIndex(idx)
      lastSelectedIndexRef.current = idx

      setLastSelectedDay(day)
    }
    setSelectedDay(day)
    setAssignStatus(null)
    setAssignError(null)
    setPreviewPlan(null)
    const workout = items.find((w) => w.day === day)
    if (workout?.playlist_id) {
      await loadPreview(day)
    }
  }

  const loadOlder = useCallback(async () => {
    if (loadingMoreRef.current || loadingBottom || !canLoadOlder) return
    loadingMoreRef.current = true
    setLoadingBottom(true)
    try {
      const offset = startOffset + items.length
      const res = await WorkoutAPI.listWorkoutsPaged({ offset, limit: PAGE, order: 'desc' })
      const more = (res.items || []).map((w) => ({ ...w, day: ct.toYmd(ct.parseDay(w.day)) }))
      // Append older items at the end; de-dupe by id so a repeated page can't
      // duplicate rows. We keep the existing items first so their indices (and
      // thus the current scroll position) stay stable.
      const merged = [...items, ...more].filter((v, i, arr) => arr.findIndex((x) => x.id === v.id) === i)
      const grew = merged.length > items.length
      if (grew) {
        merged.sort((a, b) => (a.day > b.day ? -1 : a.day < b.day ? 1 : 0))
        setItems(merged)
      }
      // Stop paging if we hit the known total or the server returned nothing new
      // (e.g. an empty/duplicate page). This prevents an endless fetch loop.
      const reachedTotal = res.total ? offset + (res.items || []).length >= res.total : (res.items || []).length < PAGE
      setCanLoadOlder(grew && !reachedTotal)
    } finally {
      setLoadingBottom(false)
      loadingMoreRef.current = false
    }
  }, [loadingBottom, canLoadOlder, startOffset, items])

  const loadNewer = useCallback(async () => {
    if (loadingMoreRef.current || loadingTop || !canLoadNewer) return
    const newOffset = Math.max(startOffset - PAGE, 0)
    if (newOffset === startOffset) {
      setCanLoadNewer(false)
      return
    }
    loadingMoreRef.current = true
    setLoadingTop(true)
    try {
      const res = await WorkoutAPI.listWorkoutsPaged({ offset: newOffset, limit: PAGE, order: 'desc' })
      const more = (res.items || []).map((w) => ({ ...w, day: ct.toYmd(ct.parseDay(w.day)) }))
      const merged = [...more, ...items].filter((v, i, arr) => arr.findIndex((x) => x.id === v.id) === i)
      const grew = merged.length > items.length
      if (grew) {
        merged.sort((a, b) => (a.day > b.day ? -1 : a.day < b.day ? 1 : 0))
        setItems(merged)
      }
      setStartOffset(newOffset)
      setCanLoadNewer(newOffset > 0 && grew)
    } finally {
      setLoadingTop(false)
      loadingMoreRef.current = false
    }
  }, [loadingTop, canLoadNewer, startOffset, items])

  const processAndAssign = async () => {
    if (!selectedDay) return
    setAssignLoading(true)
    setAssignStatus(null)
    setAssignError(null)
    try {
      const processedId = await WorkoutAPI.processYoutubePlaylist(playlistUrl.trim())
      await WorkoutAPI.assignWorkoutToDate(selectedDay, {
        name: items.find((w) => w.day === selectedDay)?.name || `Workout ${selectedDay}`,
        wyt_playlist_id: processedId,
      })
      await load()
      setScrollToIndex(lastSelectedIndex || 0)
      await loadPreview(selectedDay)
      setAssignStatus('Assigned successfully')
    } catch (e: any) {
      setAssignError(e?.message || 'Failed to process or assign')
    } finally {
      setAssignLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl md:px-4 md:py-8">
      {error && <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text>}

      <div className="grid h-[calc(100vh-60px)] grid-cols-1 gap-6 md:h-[calc(100vh-60px-64px)] md:grid-cols-2">
        <Card className={`flex min-h-0 flex-col rounded-none p-0 md:rounded-lg ${selectedDay ? 'hidden md:flex' : ''}`}>
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-slate-700">
            <Heading level={3} className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Schedule
            </Heading>
            <Button onClick={addPlaceholder} disabled={adding || loading}>
              Add New Date
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            {loading && (
              <div className="p-4">
                <Text className="text-slate-500 dark:text-slate-400">Loading…</Text>
              </div>
            )}
            {!loading && items.length === 0 && (
              <div className="p-4">
                <Text className="text-slate-500 dark:text-slate-400">No workouts yet.</Text>
              </div>
            )}
            {!loading && items.length > 0 && (
              <VirtualizedList
                items={items}
                scrollToIndex={scrollToIndex}
                scrollNonce={scrollNonce}
                renderItem={(it) => {
                  const color =
                    (isToday(it.day) && 'text-green-700 dark:text-green-300') ||
                    (isPast(it.day) && 'text-slate-400 dark:text-slate-500') ||
                    (isFuture(it.day) && 'text-indigo-700 dark:text-indigo-300') ||
                    'text-slate-900 dark:text-slate-100'

                  const border = isToday(it.day) ? 'border-2 border-green-700 dark:border-green-300' : ''
                  const editable = isFuture(it.day)
                  const selected = selectedDay === it.day
                  const recent = selectedDay === null && lastSelectedDay === it.day
                  return (
                    <div key={`${it.day}-${it.id}`} className="px-2 py-1">
                      <button
                        type="button"
                        onClick={() => handleSelectDay(it.day)}
                        className={`${border} group w-full rounded-lg px-4 py-3 text-left ${editable ? 'hover:bg-slate-50 dark:hover:bg-slate-800' : 'cursor-default'} ${
                          selected
                            ? 'ring-2 ring-indigo-500'
                            : recent
                              ? 'bg-slate-50 ring-2 ring-slate-400 dark:bg-slate-800'
                              : 'ring-1 ring-transparent hover:ring-slate-300 dark:hover:ring-slate-600'
                        } `}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <div className={`font-medium ${color}`}>{ct.formatDate(it.day)}</div>
                              {it.playlist_id && (
                                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
                                  Assigned
                                </span>
                              )}
                            </div>
                            {it.playlist_title && (
                              <div className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                                {it.playlist_title}
                              </div>
                            )}
                            {!it.playlist_title && (
                              <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                Needs playlist
                              </div>
                            )}
                            {/* <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{it.day}</div> */}
                          </div>
                          <div className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{it.day}</div>
                        </div>
                      </button>
                    </div>
                  )
                }}
                onReachTop={canLoadNewer ? loadNewer : undefined}
                onReachBottom={canLoadOlder ? loadOlder : undefined}
                loadingTop={loadingTop}
                loadingBottom={loadingBottom}
              />
            )}
          </div>
        </Card>

        <Card className={`min-h-0 rounded-none p-0 md:rounded-lg ${selectedDay ? '' : 'hidden md:block'}`}>
          <div className="max-h-full min-h-0 overflow-y-auto">
            {!selectedDay && (
              <div className="flex h-full min-h-[360px] items-center justify-center">
                <Text className="text-slate-500 dark:text-slate-400">Select a future date to configure…</Text>
              </div>
            )}
            {selectedDay && (
              <div className={`${isFuture(selectedDay) ? 'space-y-1' : ''}`}>
                <div className={`${isFuture(selectedDay) ? 'px-4 pt-4' : ''}`}>
                  <div className="flex items-center gap-2">
                    {/* Back (mobile only) */}
                    <div className="md:hidden">
                      <Button plain onClick={() => setSelectedDay(null)}>
                        <ArrowLeftIcon className="h-4 w-4" />
                        Back
                      </Button>
                    </div>
                    {isFuture(selectedDay) && (
                      <>
                        <Input
                          name="playlist_url"
                          placeholder="Add YT Playlist or Video Id or URL…"
                          value={playlistUrl}
                          onChange={(e) => setPlaylistUrl(e.target.value)}
                        />
                        <Button onClick={processAndAssign} disabled={assignLoading || !playlistUrl.trim()}>
                          {assignLoading ? 'Saving…' : 'SAVE'}
                        </Button>
                      </>
                    )}
                  </div>
                  <YouTubeIdDisplay previewPlan={previewPlan} />
                  {!previewPlan && (
                    <Text className="text-sm text-slate-500 md:hidden dark:text-slate-400">
                      {ct.formatDate(selectedDay)}
                    </Text>
                  )}
                  {assignError && <Text className="text-sm text-red-600 dark:text-red-400">{assignError}</Text>}
                  {assignStatus && <Text className="text-sm text-green-600 dark:text-green-400">{assignStatus}</Text>}
                </div>

                {!previewPlan && isFuture(selectedDay) && (
                  <div className="flex h-[360px] items-center justify-center bg-slate-50 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    Add YouTube Playlist URL to continue…
                  </div>
                )}
                {!previewPlan && !isFuture(selectedDay) && (
                  <div className="flex h-[360px] items-center justify-center">
                    <Text className="text-slate-500 dark:text-slate-400">Select a future date to configure…</Text>
                  </div>
                )}

                {previewPlan && <WorkoutComponent plan={previewPlan} preview={true} allowStepClick={true} />}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

function VirtualizedList<T>({
  items,
  renderItem,
  onReachTop,
  onReachBottom,
  loadingTop,
  loadingBottom,
  scrollToIndex,
  scrollNonce,
}: {
  items: T[]
  renderItem: (item: T, index: number) => React.ReactNode
  onReachTop?: () => void
  onReachBottom?: () => void
  loadingTop?: boolean
  loadingBottom?: boolean
  scrollToIndex?: number
  scrollNonce?: number
}) {
  const parentRef = useRef<HTMLDivElement | null>(null)
  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 84,
    measureElement: (el) => el.getBoundingClientRect().height,
    overscan: 8,
  })

  // Only scroll programmatically when an explicit trigger (scrollNonce) fires.
  // Crucially, we do NOT depend on items.length here: appending/prepending a
  // lazy-loaded batch must not re-run this effect, otherwise the list would
  // jump back to the previously targeted index on every page load.
  useEffect(() => {
    if (typeof scrollToIndex === 'number' && scrollToIndex >= 0 && scrollToIndex < items.length) {
      requestAnimationFrame(() => {
        rowVirtualizer.scrollToIndex(scrollToIndex, { align: 'center' })
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollNonce])

  const virtualItems = rowVirtualizer.getVirtualItems()
  const totalSize = rowVirtualizer.getTotalSize()
  return (
    <div
      ref={parentRef}
      className="h-full overflow-y-auto"
      onScroll={(e) => {
        const el = e.currentTarget
        if (!el) return
        const atTop = el.scrollTop <= 32
        const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= 32
        if (atTop && onReachTop) onReachTop()
        if (atBottom && onReachBottom) onReachBottom()
      }}
    >
      {loadingTop && (
        <div className="sticky top-0 z-10 w-full bg-gradient-to-b from-white/80 to-transparent py-1 text-center text-xs text-slate-500 backdrop-blur dark:from-slate-900/80">
          Loading…
        </div>
      )}
      <div style={{ height: totalSize, width: '100%', position: 'relative' }}>
        {virtualItems.map((vi) => {
          const index = vi.index
          const item = items[index]
          return (
            <div
              key={vi.key}
              ref={rowVirtualizer.measureElement}
              data-index={vi.index}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${vi.start}px)`,
              }}
            >
              {renderItem(item, index)}
            </div>
          )
        })}
      </div>
      {loadingBottom && (
        <div className="sticky bottom-0 z-10 w-full bg-gradient-to-t from-white/80 to-transparent py-1 text-center text-xs text-slate-500 backdrop-blur dark:from-slate-900/80">
          Loading…
        </div>
      )}
    </div>
  )
}
