'use client'

import { useVirtualizer } from '@tanstack/react-virtual'
import * as React from 'react'

interface VirtualizedChatListProps<T> {
  items: T[]
  renderItem: (item: T, index: number) => React.ReactNode
  className?: string
  overscan?: number
  onReachTop?: () => void
  followOutput?: boolean
  scrollToEndSignal?: any
  /** Changes when item content (not count) grows. Scrolls to end if user is near bottom. */
  contentScrollSignal?: unknown
}

export default function VirtualizedChatList<T>({
  items,
  renderItem,
  className,
  overscan = 12,
  onReachTop,
  followOutput = true,
  scrollToEndSignal,
  contentScrollSignal,
}: VirtualizedChatListProps<T>) {
  const parentRef = React.useRef<HTMLDivElement | null>(null)
  const lastCountRef = React.useRef<number>(items.length)

  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 56,
    overscan,
    measureElement: (el) => el.getBoundingClientRect().height,
  })

  // Stick to bottom for new output when already near bottom
  React.useEffect(() => {
    const scrollEl = parentRef.current
    if (!scrollEl) return

    const atBottom = scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight < 48
    const grew = items.length >= lastCountRef.current
    lastCountRef.current = items.length

    if (followOutput && atBottom && grew) {
      rowVirtualizer.scrollToIndex(items.length - 1, { align: 'end' })
    }
  }, [items.length])

  // Imperative scroll-to-end when external signal changes
  React.useEffect(() => {
    if (scrollToEndSignal === undefined) return
    if (items.length === 0) return
    rowVirtualizer.scrollToIndex(items.length - 1, { align: 'end' })
  }, [scrollToEndSignal, items.length])

  // Follow content growth within items (e.g. reasoning text streaming)
  React.useEffect(() => {
    if (contentScrollSignal === undefined) return
    if (items.length === 0) return
    const scrollEl = parentRef.current
    if (!scrollEl) return
    const distFromBottom = scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight
    if (distFromBottom > 300) return
    const id = requestAnimationFrame(() => {
      rowVirtualizer.scrollToIndex(items.length - 1, { align: 'end' })
    })
    return () => cancelAnimationFrame(id)
  }, [contentScrollSignal])

  // Lazy load older on reach top
  const onScroll = React.useCallback(() => {
    const el = parentRef.current
    if (!el) return
    // Inform header/content listeners about scroll state
    try {
      window.dispatchEvent(new CustomEvent('content-scroll', { detail: { scrolled: el.scrollTop > 0 } }))
    } catch {}

    if (onReachTop && el.scrollTop <= 16) {
      onReachTop()
    }
  }, [onReachTop])

  const virtualItems = rowVirtualizer.getVirtualItems()
  const totalSize = rowVirtualizer.getTotalSize()

  return (
    <div ref={parentRef} onScroll={onScroll} className={className}>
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
    </div>
  )
}
