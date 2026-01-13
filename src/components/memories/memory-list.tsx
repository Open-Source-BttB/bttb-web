'use client'

import { Memory } from '@/lib/api/memory-types'
import { Loader2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import MemoryCard from './memory-card'

interface MemoryListProps {
  memories: Memory[]
  onUpdate: (id: number, content: string) => Promise<void>
  onDelete: (id: number) => Promise<void>
  onLoadMore: () => Promise<void>
  hasMore: boolean
  isLoadingMore: boolean
  updatingId?: number | null
  deletingId?: number | null
}

export default function MemoryList({
  memories,
  onUpdate,
  onDelete,
  onLoadMore,
  hasMore,
  isLoadingMore,
  updatingId = null,
  deletingId = null,
}: MemoryListProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!hasMore || isLoadingMore) return

    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries
      if (entry.isIntersecting) {
        onLoadMore()
      }
    })

    const current = sentinelRef.current
    if (current) observer.observe(current)

    return () => {
      if (current) observer.unobserve(current)
    }
  }, [hasMore, isLoadingMore, onLoadMore])

  if (!memories.length) {
    return (
      <div className="rounded-lg border border-gray-200 bg-slate-50 p-6 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
        No memories yet. Create one to get started.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {memories.map((memory, index) => (
        <MemoryCard
          key={memory.id}
          memory={memory}
          onUpdate={onUpdate}
          onDelete={onDelete}
          isUpdating={updatingId === memory.id}
          isDeleting={deletingId === memory.id}
          displayIndex={index + 1}
        />
      ))}

      {hasMore ? (
        <div ref={sentinelRef} className="flex items-center justify-center py-3 text-slate-500 dark:text-slate-400">
          {isLoadingMore ? (
            <span className="inline-flex items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading more memories...
            </span>
          ) : (
            <span className="text-sm">Scroll to load more</span>
          )}
        </div>
      ) : (
        <div className="py-3 text-center text-sm text-slate-500 dark:text-slate-400">No more memories</div>
      )}
    </div>
  )
}
