'use client'

import MemoriesScopeForm, { ScopeFormState } from '@/components/memories/memories-scope-form'
import MemoryComposer from '@/components/memories/memory-composer'
import MemoryList from '@/components/memories/memory-list'
import { useAuth } from '@/hooks'
import { Memory, MemoryLevel, MemoryQuery } from '@/lib/api/memory-types'
import { MemoryAPI } from '@/lib/api/memory.api'
import { hasMinRole } from '@/lib/utils/access-control'
import { useCallback, useMemo, useState } from 'react'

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
  const [isCreating, setIsCreating] = useState(false)
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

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
      const result = await fetchMemories(enforcedScope, memories.length)
      setMemories((prev) => [...prev, ...result])
      setHasMore(result.length >= pageSize)
    } catch (err: any) {
      setError(err?.message || 'Failed to load more memories')
    } finally {
      setIsLoadingMore(false)
    }
  }, [enforcedScope, fetchMemories, hasMore, isLoadingMore, memories.length, pageSize])

  const handleCreate = useCallback(
    async (content: string) => {
      const validationError = validateScope(enforcedScope)
      if (validationError) {
        setError(validationError)
        return
      }

      setError(null)
      setIsCreating(true)
      try {
        const created = await MemoryAPI.createMemory({
          memory: content,
          agentId: enforcedScope.agentId || undefined,
          conversationId: enforcedScope.conversationId || undefined,
        })
        setMemories((prev) => [created, ...prev])
      } catch (err: any) {
        setError(err?.message || 'Failed to create memory')
      } finally {
        setIsCreating(false)
      }
    },
    [enforcedScope, validateScope]
  )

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

      <MemoryComposer
        level={appliedScope.level || 'user'}
        agentId={appliedScope.agentId || null}
        conversationId={appliedScope.conversationId || null}
        onCreate={handleCreate}
        isCreating={isCreating}
      />

      <MemoryList
        memories={memories}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        onLoadMore={loadMore}
        hasMore={hasMore}
        isLoadingMore={isLoadingMore}
        updatingId={updatingId}
        deletingId={deletingId}
      />
    </div>
  )
}
