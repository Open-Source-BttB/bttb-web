'use client'

import ConfirmDialog from '@/components/ui/confirm-dialog'
import { Memory } from '@/lib/api/memory-types'
import { Button, Dropdown, DropdownButton, DropdownItem, DropdownMenu } from '@/ui-kit'
import { EllipsisHorizontalIcon } from '@heroicons/react/16/solid'
import clsx from 'clsx'
import { Clock, Edit3, Save, Trash2, X } from 'lucide-react'
import { useState } from 'react'

interface MemoryCardProps {
  memory: Memory
  onUpdate: (id: number, content: string) => Promise<void>
  onDelete: (id: number) => Promise<void>
  isUpdating?: boolean
  isDeleting?: boolean
}

export default function MemoryCard({
  memory,
  onUpdate,
  onDelete,
  isUpdating = false,
  isDeleting = false,
}: MemoryCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(memory.memory)
  const [error, setError] = useState<string | null>(null)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)

  const deletePreview = memory.memory.trim()
  const deleteDescription =
    deletePreview.length > 180 ? `${deletePreview.slice(0, 180)}…` : deletePreview || 'this memory'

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
    <div className="group relative border-b border-gray-200 bg-white p-4 text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800">
      <div className="absolute top-3 right-3 flex items-center gap-2 opacity-0 transition group-hover:opacity-100">
        {isEditing ? (
          <div className="flex items-center gap-1">
            <Button color="indigo" onClick={handleSave} disabled={isUpdating} aria-label="Save memory">
              <Save data-slot="icon" />
            </Button>
            <Button plain onClick={handleCancel} aria-label="Cancel edit">
              <X data-slot="icon" />
            </Button>
          </div>
        ) : (
          <Dropdown>
            <DropdownButton plain aria-label="More options">
              <EllipsisHorizontalIcon className="h-5 w-5" />
            </DropdownButton>
            <DropdownMenu anchor="bottom end">
              <DropdownItem onClick={() => setIsEditing(true)}>
                <Edit3 data-slot="icon" />
                Edit
              </DropdownItem>
              <DropdownItem
                onClick={() => setIsDeleteConfirmOpen(true)}
                disabled={isDeleting}
                className="!text-red-600 hover:!bg-red-50 data-focus:!bg-red-50 dark:!text-red-300 dark:hover:!bg-red-900/30 dark:data-focus:!bg-red-900/30 [&_[data-slot=icon]]:!text-red-500 dark:[&_[data-slot=icon]]:!text-red-300"
              >
                <Trash2 data-slot="icon" />
                Delete
              </DropdownItem>
              <DropdownItem disabled>
                <Clock data-slot="icon" />
                Saved {new Date(memory.updatedAt).toLocaleString()}
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-2 pr-14">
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
        <p className="pr-14 text-sm leading-relaxed whitespace-pre-wrap text-slate-900 dark:text-slate-100">
          {memory.memory}
        </p>
      )}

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
