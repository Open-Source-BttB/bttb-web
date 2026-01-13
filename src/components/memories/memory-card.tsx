'use client'

import ConfirmDialog from '@/components/ui/confirm-dialog'
import { Memory } from '@/lib/api/memory-types'
import { Button } from '@/ui-kit'
import clsx from 'clsx'
import { Clock, Edit3, Save, Trash2, X } from 'lucide-react'
import { useState } from 'react'

interface MemoryCardProps {
  memory: Memory
  onUpdate: (id: number, content: string) => Promise<void>
  onDelete: (id: number) => Promise<void>
  isUpdating?: boolean
  isDeleting?: boolean
  displayIndex?: number
}

export default function MemoryCard({
  memory,
  onUpdate,
  onDelete,
  isUpdating = false,
  isDeleting = false,
  displayIndex,
}: MemoryCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(memory.memory)
  const [error, setError] = useState<string | null>(null)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)

  const deletePreview = memory.memory.trim()
  const deleteDescription =
    deletePreview.length > 180 ? `${deletePreview.slice(0, 180)}…` : deletePreview || 'this memory'

  const levelLabel = memory.conversationId ? 'Conversation' : memory.agentId ? 'Agent' : 'User'

  const handleSave = async () => {
    if (!draft.trim()) {
      setError('Memory text is required')
      return
    }

    setError(null)
    await onUpdate(memory.id, draft.trim())
    setIsEditing(false)
  }

  const handleCancel = () => {
    setDraft(memory.memory)
    setIsEditing(false)
    setError(null)
  }

  const handleDelete = async () => {
    if (isDeleting) return
    await onDelete(memory.id)
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-slate-50 p-4 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {typeof displayIndex === 'number' && (
            <span className="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-sm border border-gray-200 bg-white px-2 text-xs font-semibold text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              {displayIndex}
            </span>
          )}
          {/* <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            {levelLabel}
          </span>
          {memory.agentId && (
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
              Agent: {memory.agentId}
            </span>
          )}
          {memory.conversationId && (
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-100">
              Conversation: {memory.conversationId}
            </span>
          )} */}
        </div>

        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button color="indigo" onClick={handleSave} disabled={isUpdating} aria-label="Save memory">
                <Save data-slot="icon" />
              </Button>
              <Button plain onClick={handleCancel} aria-label="Cancel edit">
                <X data-slot="icon" />
              </Button>
            </>
          ) : (
            <>
              <Button plain onClick={() => setIsEditing(true)} aria-label="Edit memory">
                <Edit3 data-slot="icon" />
              </Button>
              <Button
                plain
                onClick={() => setIsDeleteConfirmOpen(true)}
                disabled={isDeleting}
                aria-label="Delete memory"
                className={clsx(isDeleting && 'opacity-70')}
              >
                <Trash2 data-slot="icon" />
              </Button>
            </>
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="space-y-2">
          <textarea
            className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/30"
            rows={3}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            disabled={isUpdating}
          />
          {error ? <p className="text-sm text-red-500 dark:text-red-400">{error}</p> : null}
        </div>
      ) : (
        <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-900 dark:text-slate-100">
          {memory.memory}
        </p>
      )}

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-400 dark:text-slate-400">
        <Clock className="h-4 w-4" />
        <span>Updated: {new Date(memory.updatedAt).toLocaleString()}</span>
      </div>

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete memory?"
        description={
          <div className="space-y-2 text-left">
            <p>This will permanently remove the memory below. This action cannot be undone.</p>
            <p className="rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-800 dark:bg-slate-800 dark:text-slate-100">
              {deleteDescription}
            </p>
          </div>
        }
        confirmText="Delete"
        cancelText="Keep"
        variant="destructive"
      />
    </div>
  )
}
