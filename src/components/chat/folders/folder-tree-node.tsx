'use client'
import { ArrowLeft, ChevronDown, ChevronRight, Folder as FolderIcon } from 'lucide-react'
import { ChatFolder } from '../types'

interface FolderTreeNodeProps {
  folder: ChatFolder
  level: number
  expanded: Record<string, boolean>
  onToggle: (folder: ChatFolder) => void
  childrenMap: Record<string, ChatFolder[]>
  onSelect: (id: ChatFolder['id']) => void
  selectedId: ChatFolder['id'] | null
  loadingId: ChatFolder['id'] | null
  excludedId?: ChatFolder['id'] | null
  onMoveTo?: (targetFolderId: ChatFolder['id'] | null) => void
}

export default function FolderTreeNode({
  folder,
  level,
  expanded,
  onToggle,
  childrenMap,
  onSelect,
  selectedId,
  loadingId,
  excludedId,
  onMoveTo,
}: FolderTreeNodeProps) {
  const isExpanded = !!expanded[folder.id]
  const rawChildren = childrenMap[folder.id] || []
  const children = excludedId ? rawChildren.filter((c) => c.id !== excludedId) : rawChildren

  return (
    <div className="ml-2 space-y-1">
      <div className="flex items-center">
        <button
          onClick={() => onToggle(folder)}
          className="mr-1 text-xs text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
        >
          {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        <div
          onClick={() => {
            onToggle(folder)
            onSelect(folder.id)
          }}
          className={`flex flex-1 items-center rounded px-2 py-1 text-left hover:bg-gray-100 dark:hover:bg-gray-700 ${
            selectedId === folder.id ? 'bg-gray-100 dark:bg-gray-700' : ''
          }`}
        >
          <span className="inline-flex flex-1 items-center gap-2">
            <FolderIcon className="h-4 w-4 text-amber-500" />
            <span className="text-gray-900 dark:text-white">{folder.name}</span>
          </span>
          {loadingId === folder.id && (
            <div className="relative mt-1 h-[2px] overflow-hidden rounded">
              <div className="fb-line absolute inset-0" />
            </div>
          )}

          {onMoveTo && selectedId === folder.id && (
            <div className="ml-2 rounded bg-indigo-600 px-2 py-2 text-xs text-white hover:bg-indigo-700">
              <ArrowLeft className="h-3 w-3" />
            </div>
          )}
        </div>
      </div>
      {isExpanded && children.length > 0 && (
        <div className="ml-4 space-y-1 border-l border-dashed border-gray-300 pl-2 dark:border-gray-700">
          {children.map((child) => (
            <FolderTreeNode
              key={child.id}
              folder={child}
              level={level + 1}
              expanded={expanded}
              onToggle={onToggle}
              childrenMap={childrenMap}
              onSelect={onSelect}
              selectedId={selectedId}
              loadingId={loadingId}
              excludedId={excludedId}
              onMoveTo={onMoveTo}
            />
          ))}
        </div>
      )}
    </div>
  )
}
