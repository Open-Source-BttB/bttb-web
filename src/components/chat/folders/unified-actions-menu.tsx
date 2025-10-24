'use client'
import { FolderInput, MoreVertical, Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import DeleteConversationButton from '../delete-conversation-button'
import DeleteFolderButton from '../delete-folder-button'
import { ChatConversation, ChatFolder } from '../types'
import InputModal from './input-modal'
import MoveToModal from './move-to-modal'

type ItemType = 'folder' | 'conversation'

interface UnifiedActionsMenuProps {
  type: ItemType
  agentId: string
  folder?: ChatFolder
  conversation?: ChatConversation
  onRename: (newName: string) => Promise<void>
  onMoveTo: (targetFolderId: string | null) => Promise<void>
  onDelete: () => void
}

export function UnifiedActionsMenu({
  type,
  agentId,
  folder,
  conversation,
  onRename,
  onMoveTo,
  onDelete,
}: UnifiedActionsMenuProps) {
  const [open, setOpen] = useState(false)
  const [renameOpen, setRenameOpen] = useState(false)
  const [renameValue, setRenameValue] = useState(folder?.name || conversation?.name || '')
  const [isRenaming, setIsRenaming] = useState(false)
  const [moveOpen, setMoveOpen] = useState(false)
  const excludedFolderId = type === 'folder' && folder ? folder.id : null

  // i want to close the menu when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (open && !(e.target as HTMLElement).closest('.unified-actions-menu')) {
        setOpen(false)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [open])

  return (
    <div className="unified-actions-menu-btn relative ml-auto">
      <button
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setOpen((v) => !v)
        }}
        className="rounded p-1 hover:bg-gray-200 dark:hover:bg-gray-700"
      >
        <MoreVertical className="h-4 w-4 text-gray-500" />
      </button>
      {open && (
        <div
          className="unified-actions-menu absolute right-0 z-50 mt-1 w-40 rounded-md border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800"
          onClick={(e) => {
            e.stopPropagation()
            e.preventDefault()
          }}
        >
          <button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setOpen(false)
              setRenameOpen(true)
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Pencil className="h-4 w-4" /> Edit
          </button>
          <button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setOpen(false)
              setMoveOpen(true)
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <FolderInput className="h-4 w-4" /> Move to
          </button>
          {type === 'conversation' && (
            <DeleteConversationButton
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
              conversation={conversation!}
              onDelete={onDelete}
            />
          )}
          {type === 'folder' && (
            <DeleteFolderButton
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
              folder={folder!}
              onDelete={onDelete}
            />
          )}
        </div>
      )}

      {renameOpen && (
        <InputModal
          title={type === 'folder' ? 'Rename Folder' : 'Rename Conversation'}
          inputValue={renameValue}
          placeholder={type === 'folder' ? 'Folder name' : 'Conversation name'}
          confirmText="Save"
          isConfirmDisabled={!renameValue.trim()}
          isLoading={isRenaming}
          onChange={setRenameValue}
          onConfirm={async () => {
            if (!renameValue.trim()) return
            setIsRenaming(true)
            try {
              await onRename(renameValue.trim())
              setRenameOpen(false)
            } finally {
              setIsRenaming(false)
            }
          }}
          onClose={() => setRenameOpen(false)}
        />
      )}

      {moveOpen && (
        <MoveToModal
          agentId={agentId}
          itemType={type}
          itemName={folder?.name || conversation?.name || ''}
          excludedFolderId={excludedFolderId}
          onClose={() => setMoveOpen(false)}
          onMove={async (target) => {
            await onMoveTo(target)
            setMoveOpen(false)
          }}
        />
      )}
    </div>
  )
}
