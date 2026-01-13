'use client'

import MemoriesScopeForm, { ScopeFormState } from '@/components/memories/memories-scope-form'
import MemoryList from '@/components/memories/memory-list'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import { useAuth } from '@/hooks'
import { Memory, MemoryLevel, MemoryQuery } from '@/lib/api/memory-types'
import { MemoryAPI } from '@/lib/api/memory.api'
import { hasMinRole } from '@/lib/utils/access-control'
import { Button, Dropdown, DropdownButton, DropdownItem, DropdownMenu } from '@/ui-kit'
import { EllipsisHorizontalIcon } from '@heroicons/react/16/solid'
import { ArrowUpDown, Check, Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

interface MemoriesClientProps {
  initialMemories: Memory[]
  initialLevel: MemoryLevel
  initialAgentId?: string | null
  initialConversationId?: string | null
  pageSize?: number
}

export default function MemoriesClient({
  initialMemories,
  initialLevel,
  initialAgentId = null,
  initialConversationId = null,
  pageSize = 30,
}: MemoriesClientProps) {
  const { user } = useAuth()
  const canEditScope = hasMinRole(user?.role, 'developer')

  const [memories, setMemories] = useState<Memory[]>(initialMemories)
  const [hasMore, setHasMore] = useState(initialMemories.length >= pageSize)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [isDeletingAll, setIsDeletingAll] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc')
  const [isDeleteAllOpen, setIsDeleteAllOpen] = useState(false)

  const [scopeForm, setScopeForm] = useState<ScopeFormState>({
    level: initialLevel,
    agentId: initialAgentId || '',
    conversationId: initialConversationId || '',
  })
  const [appliedScope, setAppliedScope] = useState<MemoryQuery>({
    level: initialLevel,
    agentId: initialAgentId,
    conversationId: initialConversationId,
  })

  const enforcedScope = useMemo<MemoryQuery>(
    () =>
      canEditScope
        ? appliedScope
        : {
            level: 'user',
            agentId: null,
            conversationId: null,
          },
    [appliedScope, canEditScope]
  )

  const scopeSummary = useMemo(() => {
    if (appliedScope.level === 'conversation') {
      return `Conversation ${appliedScope.conversationId || ''}`.trim()
    }
    if (appliedScope.level === 'agent') {
      return `Agent ${appliedScope.agentId || ''}`.trim()
    }
    return 'User'
  }, [appliedScope.agentId, appliedScope.conversationId, appliedScope.level])

  const normalizeScope = useCallback((scope: ScopeFormState): MemoryQuery => {
    return {
      level: scope.level,
      agentId: scope.level === 'agent' ? scope.agentId.trim() || null : null,
      conversationId: scope.level === 'conversation' ? scope.conversationId.trim() || null : null,
    }
  }, [])

  const validateScope = useCallback((scope: MemoryQuery): string | null => {
    if (scope.level === 'agent' && !scope.agentId) {
      return 'Agent id is required for agent scope'
    }
    if (scope.level === 'conversation' && !scope.conversationId) {
      return 'Conversation id is required for conversation scope'
    }
    return null
  }, [])

  const fetchMemories = useCallback(
    async (scope: MemoryQuery, offset: number) => {
      const result = await MemoryAPI.listMemories({
        level: scope.level,
        agentId: scope.agentId || undefined,
        conversationId: scope.conversationId || undefined,
        limit: pageSize,
        offset,
      })
      return result
    },
    [pageSize]
  )

  const fetchAndSetMemories = useCallback(
    async (scope: MemoryQuery, offset: number) => {
      if (searchQuery.trim()) {
        const result = await MemoryAPI.searchMemories({
          query: searchQuery.trim(),
          limit: pageSize,
          offset,
        })
        return result
      }
      return fetchMemories(scope, offset)
    },
    [fetchMemories, pageSize, searchQuery]
  )

  const applyScope = useCallback(
    async (event?: React.FormEvent) => {
      event?.preventDefault()
      const normalized = normalizeScope(scopeForm)
      const validationError = validateScope(normalized)
      if (validationError) {
        setError(validationError)
        return
      }

      setError(null)
      setIsRefreshing(true)
      try {
        const result = await fetchMemories(normalized, 0)
        setMemories(result)
        setHasMore(result.length >= pageSize)
        setAppliedScope(normalized)
      } catch (err: any) {
        setError(err?.message || 'Failed to load memories')
      } finally {
        setIsRefreshing(false)
      }
    },
    [fetchMemories, normalizeScope, pageSize, scopeForm, validateScope]
  )

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return
    setIsLoadingMore(true)
    try {
      const result = await fetchAndSetMemories(enforcedScope, memories.length)
      setMemories((prev) => [...prev, ...result])
      setHasMore(result.length >= pageSize)
    } catch (err: any) {
      setError(err?.message || 'Failed to load more memories')
    } finally {
      setIsLoadingMore(false)
    }
  }, [enforcedScope, fetchAndSetMemories, hasMore, isLoadingMore, memories.length, pageSize])

  const handleUpdate = useCallback(async (id: number, content: string) => {
    setUpdatingId(id)
    setError(null)
    try {
      const updated = await MemoryAPI.updateMemory(id, content)
      setMemories((prev) => prev.map((item) => (item.id === id ? updated : item)))
    } catch (err: any) {
      setError(err?.message || 'Failed to update memory')
    } finally {
      setUpdatingId(null)
    }
  }, [])

  const handleDelete = useCallback(async (id: number) => {
    setDeletingId(id)
    setError(null)
    try {
      await MemoryAPI.deleteMemory(id)
      setMemories((prev) => prev.filter((item) => item.id !== id))
    } catch (err: any) {
      setError(err?.message || 'Failed to delete memory')
    } finally {
      setDeletingId(null)
    }
  }, [])

  const handleDeleteAll = useCallback(async () => {
    if (!memories.length) return
    setIsDeletingAll(true)
    setError(null)
    try {
      await MemoryAPI.deleteAllMemories({
        level: enforcedScope.level,
        agentId: enforcedScope.agentId || undefined,
        conversationId: enforcedScope.conversationId || undefined,
      })
      setMemories([])
      setHasMore(false)
      setIsDeleteAllOpen(false)
    } catch (err: any) {
      setError(err?.message || 'Failed to delete memories')
    } finally {
      setIsDeletingAll(false)
    }
  }, [memories])

  const filteredMemories = useMemo(() => {
    return [...memories].sort((a, b) => {
      const aDate = new Date(a.updatedAt || a.createdAt || '').getTime()
      const bDate = new Date(b.updatedAt || b.createdAt || '').getTime()
      return sortOrder === 'desc' ? bDate - aDate : aDate - bDate
    })
  }, [memories, sortOrder])

  const emptyMessage = searchQuery ? 'No memories match your search.' : 'No memories yet. Create one to get started.'

  useEffect(() => {
    const run = async () => {
      setIsRefreshing(true)
      try {
        const result = await fetchAndSetMemories(enforcedScope, 0)
        setMemories(result)
        setHasMore(result.length >= pageSize)
      } catch (err: any) {
        setError(err?.message || 'Failed to load memories')
      } finally {
        setIsRefreshing(false)
      }
    }

    run()
  }, [enforcedScope, fetchAndSetMemories, pageSize, searchQuery])

  return (
    <div className="flex flex-col gap-4">
      {canEditScope && (
        <MemoriesScopeForm
          scopeForm={scopeForm}
          onScopeChange={setScopeForm}
          onApplyScope={applyScope}
          isRefreshing={isRefreshing}
          scopeSummary={scopeSummary}
          error={error}
        />
      )}

      <div className="flex flex-wrap items-center gap-3 border-b border-gray-200 pb-3 dark:border-slate-700">
        <div className="relative flex flex-1 items-center gap-2 bg-transparent px-1 py-1 text-sm text-slate-700 dark:text-slate-100">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search memories"
            className="w-full max-w-xs rounded-full border border-gray-200 px-9 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 md:max-w-sm dark:border-slate-700 dark:bg-transparent dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/30"
          />
        </div>

        <div className="flex items-center gap-2">
          <Dropdown>
            <DropdownButton plain aria-label="Sort memories">
              <ArrowUpDown className="h-4 w-4" />
            </DropdownButton>
            <DropdownMenu anchor="bottom end">
              <DropdownItem onClick={() => setSortOrder('desc')}>
                <span>Newest first</span>
                {sortOrder === 'desc' ? <Check className="ml-2 h-4 w-4" /> : null}
              </DropdownItem>
              <DropdownItem onClick={() => setSortOrder('asc')}>
                <span>Oldest first</span>
                {sortOrder === 'asc' ? <Check className="ml-2 h-4 w-4" /> : null}
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>

          <Dropdown>
            <DropdownButton plain aria-label="More memory actions">
              <EllipsisHorizontalIcon className="h-5 w-5" />
            </DropdownButton>
            <DropdownMenu anchor="bottom end">
              <DropdownItem
                onClick={() => setIsDeleteAllOpen(true)}
                disabled={!memories.length || isDeletingAll}
                className="!text-red-600 hover:!bg-red-50 data-focus:!bg-red-50 dark:!text-red-300 dark:hover:!bg-red-900/30 dark:data-focus:!bg-red-900/30"
              >
                Delete all memories
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </div>
      </div>

      <div className="max-h-[60vh] overflow-y-auto pr-1">
        <MemoryList
          memories={filteredMemories}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          onLoadMore={loadMore}
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          updatingId={updatingId}
          deletingId={deletingId}
          emptyMessage={emptyMessage}
        />
      </div>

      <ConfirmDialog
        isOpen={isDeleteAllOpen}
        onClose={() => setIsDeleteAllOpen(false)}
        onConfirm={handleDeleteAll}
        title="Delete all memories?"
        description="This will permanently remove all memories"
        confirmText={isDeletingAll ? 'Deleting...' : 'Delete all'}
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  )
}
