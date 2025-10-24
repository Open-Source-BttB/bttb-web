'use client'
import { FoldersAPI } from '@/lib/api/folders.api'
import { ArrowLeft, Folder as FolderIcon, MessageSquare } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ChatFolder } from '../types'
import FolderTreeNode from './folder-tree-node'

interface MoveToModalProps {
  agentId: string
  itemType: 'folder' | 'conversation'
  itemName: string
  excludedFolderId?: string | null // when moving a folder, exclude itself (and optionally descendants)
  onClose: () => void
  onMove: (targetFolderId: string | null) => Promise<void>
}

export default function MoveToModal({
  agentId,
  itemType,
  itemName,
  excludedFolderId = null,
  onClose,
  onMove,
}: MoveToModalProps) {
  const [tree, setTree] = useState<Record<string, ChatFolder[]>>({})
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [selectedTargetId, setSelectedTargetId] = useState<string | 'root' | null>(null)
  const [loadingId, setLoadingId] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      const roots = await FoldersAPI.listFolders(agentId)
      setTree({ root: excludedFolderId ? roots.filter((f) => f.id !== excludedFolderId) : roots })
    })()
  }, [agentId, excludedFolderId])

  const toggleExpand = async (folder: ChatFolder) => {
    const isExpanded = expanded[folder.id]
    if (isExpanded) {
      setExpanded((e) => ({ ...e, [folder.id]: false }))
      return
    }
    if (!tree[folder.id]) {
      const children = await FoldersAPI.listFolders(agentId, folder.id)
      const filtered = excludedFolderId ? children.filter((c) => c.id !== excludedFolderId) : children
      setTree((t) => ({ ...t, [folder.id]: filtered }))
    }
    setExpanded((e) => ({ ...e, [folder.id]: true }))
  }

  const handleMove = async () => {
    if (selectedTargetId === null) return
    setLoadingId(selectedTargetId === 'root' ? 'root' : selectedTargetId)
    await onMove(selectedTargetId === 'root' ? null : selectedTargetId)
    setLoadingId(null)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex cursor-default items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={(e) => {
        e.stopPropagation()
        e.preventDefault()
        onClose()
      }}
    >
      <div
        className="flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-lg bg-white p-0 dark:bg-gray-800"
        onClick={(e) => {
          e.stopPropagation()
          e.preventDefault()
        }}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <div className="font-semibold text-gray-900 dark:text-white">Move to</div>
          <button className="text-gray-500 hover:text-gray-900 dark:hover:text-white" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-auto px-4 py-6 pb-16">
          <div
            className={`mb-4 flex items-center gap-3 rounded-md border p-3 ${
              itemType === 'folder'
                ? 'border-amber-200/70 bg-amber-50 dark:border-amber-700/50 dark:bg-amber-950/20'
                : 'border-indigo-200/70 bg-indigo-50 dark:border-indigo-700/50 dark:bg-indigo-950/20'
            }`}
          >
            {itemType === 'folder' ? (
              <FolderIcon className="h-5 w-5 text-amber-500" />
            ) : (
              <MessageSquare className="h-5 w-5 text-indigo-600" />
            )}
            <div className="min-w-0">
              <div className="text-xs tracking-wide text-gray-600 uppercase dark:text-gray-300">Moving {itemType}</div>
              <div className="truncate font-medium text-gray-900 dark:text-white">{itemName}</div>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedTargetId('root')}
                className={`flex w-full flex-1 items-center rounded px-2 py-1 text-left hover:bg-gray-100 dark:hover:bg-gray-700 ${
                  selectedTargetId === 'root' ? 'bg-gray-100 dark:bg-gray-700' : ''
                }`}
              >
                <span className="inline-flex flex-1 items-center gap-2">
                  <FolderIcon className="h-4 w-4 text-amber-500" />
                  <span className="text-gray-900 dark:text-white">TOP-LEVEL</span>
                </span>
                {selectedTargetId === 'root' && (
                  <div className="ml-2 rounded bg-indigo-600 px-2 py-2 text-xs text-white hover:bg-indigo-700">
                    <ArrowLeft className="h-3 w-3" />
                  </div>
                )}
              </button>
            </div>
            <div className="mt-2 space-y-1">
              {(tree['root'] || []).map((f) => (
                <FolderTreeNode
                  key={f.id}
                  folder={f}
                  level={0}
                  expanded={expanded}
                  onToggle={toggleExpand}
                  childrenMap={tree}
                  onSelect={(id) => setSelectedTargetId(id)}
                  selectedId={selectedTargetId}
                  loadingId={loadingId}
                  excludedId={excludedFolderId || null}
                  onMoveTo={async (id) => {
                    setSelectedTargetId(id)
                    await handleMove()
                  }}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 px-4 py-3 dark:border-gray-700">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
          >
            Cancel
          </button>
          <button
            disabled={!selectedTargetId && selectedTargetId !== 'root'}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              handleMove()
            }}
            className={`rounded px-4 py-1.5 text-white ${
              selectedTargetId || selectedTargetId === 'root'
                ? 'bg-indigo-600 hover:bg-indigo-700'
                : 'cursor-not-allowed bg-indigo-400/60'
            }`}
          >
            Move
          </button>
        </div>
      </div>
    </div>
  )
}
