'use client'

import { useAuth } from '@/hooks/use-auth'
import { ConversationAPI } from '@/lib/api/conversation.api'
import { FoldersAPI } from '@/lib/api/folders.api'
import { UserAPI } from '@/lib/api/user.api'
import { getPreference } from '@/lib/user/preferences'
import { ArrowUpDown, Check, Folder as FolderIcon, FolderUp, Loader2, MessageSquare, Plus } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import FolderPath from './folders/folder-path'
import InputModal from './folders/input-modal'
import { UnifiedActionsMenu } from './folders/unified-actions-menu'
import { ChatConversation, ChatFolder, ChatMode, FolderPathItem } from './types'

const generateName = (prefix: string = '') => {
  const date = new Date()
  const formatter = new Intl.DateTimeFormat('en-US', {
    month: 'numeric',
    day: 'numeric',
    year: '2-digit',
    hour: 'numeric',
    minute: 'numeric',
    timeZone: 'America/New_York',
  })

  return `${prefix ? `${prefix} ` : ''}${formatter.format(date).replace(',', '-')}`
}

interface ConversationListProps {
  agentId: string
  initialPath: FolderPathItem[]
  initialFolders: ChatFolder[]
  initialConversations: ChatConversation[]
  toolbarRightActions?: ReactNode
  onConversationNavigate?: () => void
}

enum SortOption {
  NameAsc = 'name-asc',
  NameDesc = 'name-desc',
  UpdatedAsc = 'updated-asc',
  UpdatedDesc = 'updated-desc',
}

const SORT_OPTIONS: Array<{
  value: SortOption
  label: string
  badge: string
  title: string
}> = [
  {
    value: SortOption.NameAsc,
    label: 'Name (A → Z)',
    badge: 'A↑',
    title: 'Sort: Name A → Z',
  },
  {
    value: SortOption.NameDesc,
    label: 'Name (Z → A)',
    badge: 'A↓',
    title: 'Sort: Name Z → A',
  },
  {
    value: SortOption.UpdatedAsc,
    label: 'Recent (Oldest → Newest)',
    badge: 'D↑',
    title: 'Sort: Recent Oldest → Newest',
  },
  {
    value: SortOption.UpdatedDesc,
    label: 'Recent (Newest → Oldest)',
    badge: 'D↓',
    title: 'Sort: Recent Newest → Oldest',
  },
]

export default function ConversationList({
  agentId,
  initialPath,
  initialFolders,
  initialConversations,
  toolbarRightActions,
  onConversationNavigate,
}: ConversationListProps) {
  const { user } = useAuth()
  const [path, setPath] = useState<FolderPathItem[]>(initialPath)
  const [folders, setFolders] = useState<ChatFolder[]>(initialFolders)
  const [conversations, setConversations] = useState<ChatConversation[]>(initialConversations)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeLoadingKey, setActiveLoadingKey] = useState<string | null>(null)
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [creating, setCreating] = useState(false)
  const [creatingConvo, setCreatingConvo] = useState(false)
  const [sortOpen, setSortOpen] = useState(false)

  const [sortOption, setSortOption] = useState<SortOption>(() => {
    const pref = user && getPreference<SortOption>(user, 'folders_sort_option')
    if (!pref) return SortOption.UpdatedDesc
    return pref
  })
  const router = useRouter()
  const sortMenuRef = useRef<HTMLDivElement | null>(null)

  const activeSortMeta = useMemo(() => SORT_OPTIONS.find((o) => o.value === sortOption)!, [sortOption])

  const currentId = useMemo(() => path[path.length - 1]?.id ?? null, [path])

  const handleSortOption = useCallback(
    (sort: SortOption) => {
      setSortOption(sort)
      setSortOpen(false)
      UserAPI.upsertUserPreference('folders_sort_option', sort)
    },
    [user]
  )

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setSortOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const compareItems = (aName: string, bName: string, aUpdatedAt: string, bUpdatedAt: string) => {
    switch (sortOption) {
      case SortOption.NameAsc:
        return aName.localeCompare(bName)
      case SortOption.NameDesc:
        return bName.localeCompare(aName)
      case SortOption.UpdatedAsc: {
        const aTime = new Date(aUpdatedAt).getTime()
        const bTime = new Date(bUpdatedAt).getTime()
        return aTime - bTime
      }
      case SortOption.UpdatedDesc: {
        const aTime = new Date(aUpdatedAt).getTime()
        const bTime = new Date(bUpdatedAt).getTime()
        return bTime - aTime
      }
      default:
        return 0
    }
  }

  const fetchItems = async (agentId: string, targetId: string | null) => {
    setError(null)
    return FoldersAPI.listFolderContent(agentId, targetId)
  }

  const handleEnterFolder = async (agentId: string, folder: FolderPathItem) => {
    try {
      setIsLoading(true)
      setActiveLoadingKey(`folder-${folder.id}`)
      const res = await fetchItems(agentId, folder.id)
      setFolders(res.folders)
      setConversations(res.conversations)
      setPath((p) => [...p, { id: folder.id, name: folder.name }])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load items')
    } finally {
      setIsLoading(false)
      setActiveLoadingKey(null)
    }
  }

  const handleGoUp = async (id: string | null = null) => {
    // If already at root, do nothing
    if (path.length <= 1) return

    let idx: number

    if (id === null) {
      // Go to root
      idx = 0
    } else {
      // Find the index of the clicked id in the path
      idx = path.findIndex((p) => p.id === id)
    }

    // If not found, or already at root, do nothing
    if (idx < 0) return

    try {
      setIsLoading(true)
      setActiveLoadingKey('back')
      // Slice the path up to and including the target id
      const newPath = path.slice(0, idx + 1)
      const targetId = newPath[newPath.length - 1]?.id ?? null
      const res = await fetchItems(agentId, targetId)
      setFolders(res.folders)
      setConversations(res.conversations)
      setPath(newPath)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load items')
    } finally {
      setIsLoading(false)
      setActiveLoadingKey(null)
    }
  }

  const handleCreateFolder = async () => {
    if (!folderName.trim() || creating) return
    setCreating(true)
    try {
      const parentId = currentId
      const folder = await FoldersAPI.create(agentId, folderName.trim(), parentId)
      setFolders((prev) => [...prev, folder].sort((a, b) => a.name.localeCompare(b.name)))
      setFolderName('')
      setShowNewFolder(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create folder')
    } finally {
      setCreating(false)
    }
  }

  const handleCreateConvo = async () => {
    if (creating) return
    const name = generateName()
    setCreating(true)
    setCreatingConvo(true)
    try {
      const convo = await ConversationAPI.createConversationInFolder(agentId || '', name.trim(), currentId)
      setConversations((prev) => [...prev, convo].sort((a, b) => a.name.localeCompare(b.name)))
      setCreating(false)
      onConversationNavigate?.()
      router.push(`/c/${convo.id}`)
      await new Promise((resolve) =>
        setTimeout(() => {
          setCreatingConvo(false)
          resolve
        }, 1000)
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create conversation')
    } finally {
      setCreating(false)
    }
  }

  const onPathClick = (folderPathItem: FolderPathItem) => {
    handleGoUp(folderPathItem.id)
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col px-4 py-4">
      <div className="mb-2 flex items-center justify-start gap-2">
        <button
          onClick={() => {
            setFolderName(generateName())
            setShowNewFolder(true)
          }}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          <span className="text-nowrap">
            <span className="hidden sm:inline">New </span>Folder
          </span>
        </button>
        <button
          onClick={handleCreateConvo}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-indigo-600 px-3 text-sm font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          disabled={creatingConvo}
        >
          {creatingConvo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span className="text-nowrap">
            <span className="hidden sm:inline">New </span>Convo
          </span>
        </button>
        <div className="ml-auto flex items-center gap-2">
          <div ref={sortMenuRef} className="relative">
            <button
              onClick={() => setSortOpen((o) => !o)}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-haspopup="menu"
              aria-expanded={sortOpen}
              title={activeSortMeta.title}
            >
              <ArrowUpDown className="h-4 w-4" />
              <span className="leading-none">{activeSortMeta.badge}</span>
            </button>
            {sortOpen && (
              <div className="absolute right-0 z-50 mt-1 w-64 overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
                <div className="py-1">
                  {SORT_OPTIONS.map((opt) => {
                    const isSelected = sortOption === opt.value
                    return (
                      <button
                        key={opt.value}
                        className={`flex w-full items-center justify-between px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                          isSelected ? 'bg-gray-50 dark:bg-gray-700' : ''
                        }`}
                        onClick={() => handleSortOption(opt.value)}
                        title={opt.title}
                      >
                        <span className="text-gray-900 dark:text-white">{opt.label}</span>
                        {isSelected && <Check className="h-4 w-4 text-indigo-600" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
          {toolbarRightActions}
        </div>
      </div>
      <div className="relative mb-3 h-[1px] overflow-hidden bg-gray-200 dark:bg-gray-700" />
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        <FolderPath path={path} onPathClick={onPathClick} />

        {error && <div className="text-sm text-red-600 dark:text-red-400">{error}</div>}

        <div className="space-y-1">
          {!(path.length === 1) && (
            <button
              onClick={() => handleGoUp(path[path.length - 2]?.id)}
              className="relative flex w-full items-center gap-3 overflow-hidden rounded-md border border-gray-200 bg-white px-3 py-2 text-left hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
              disabled={isLoading}
            >
              <FolderUp className="h-4 w-4 text-gray-600" />
              <span className="text-gray-900 dark:text-white">...</span>
              <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] overflow-hidden rounded-b-md bg-transparent">
                {isLoading && activeLoadingKey === 'back' && <div className="fb-line absolute inset-0" />}
              </div>
            </button>
          )}

          {!(path.length === 1) && folders.length === 0 && conversations.length === 0 && !isLoading && (
            <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">This folder is empty</div>
          )}

          {folders
            .slice()
            .sort((a, b) => compareItems(a.name, b.name, a.updated_at, b.updated_at))
            .map((folder: ChatFolder) => (
              <div
                key={folder.id}
                onClick={() => handleEnterFolder(agentId, { id: folder.id, name: folder.name })}
                className="folder relative flex w-full items-center gap-3 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-left hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
              >
                <FolderIcon className="h-4 w-4 text-amber-500" />
                <span className="font-medium text-gray-900 dark:text-white">{folder.name}</span>
                <UnifiedActionsMenu
                  type="folder"
                  agentId={agentId}
                  folder={folder}
                  onRename={async (newName) => {
                    await FoldersAPI.update(folder.id, newName)
                    setFolders((prev) => prev.map((f) => (f.id === folder.id ? { ...f, name: newName } : f)))
                  }}
                  onDelete={() => {
                    setFolders((prev) => prev.filter((f) => f.id !== folder.id))
                  }}
                  onMoveTo={async (targetFolderId) => {
                    await FoldersAPI.moveFolder(folder.id, targetFolderId)
                    setFolders((prev) => prev.filter((f) => f.id !== folder.id))
                  }}
                />
                <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] overflow-hidden rounded-b-md bg-transparent">
                  {isLoading && activeLoadingKey === `folder-${folder.id}` && (
                    <div className="fb-line absolute inset-0" />
                  )}
                </div>
              </div>
            ))}

          {conversations
            .slice()
            .sort((a, b) => compareItems(a.name, b.name, a.updated_at, b.updated_at))
            .map((conversation: ChatConversation) => (
              <div key={conversation.id} className="relative">
                <Link
                  href={`/c/${conversation.id}`}
                  onClick={() => onConversationNavigate?.()}
                  className="flex w-full items-center gap-3 rounded-md border border-gray-200 bg-white px-3 py-2 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
                >
                  <MessageSquare className="h-4 w-4 text-indigo-500" />
                  <span className="text-gray-900 dark:text-white">{conversation.name}</span>
                  <UnifiedActionsMenu
                    type="conversation"
                    agentId={agentId}
                    conversation={conversation}
                    onRename={async (newName) => {
                      await ConversationAPI.updateConversation(conversation.id, { name: newName })
                      setConversations((prev) =>
                        prev.map((c) => (c.id === conversation.id ? { ...c, name: newName } : c))
                      )
                    }}
                    onDelete={() => {
                      setConversations((prev) => prev.filter((c) => c.id !== conversation.id))
                    }}
                    onMoveTo={async (targetFolderId) => {
                      await ConversationAPI.moveConversation(conversation.id, targetFolderId)
                      setConversations((prev) => prev.filter((c) => c.id !== conversation.id))
                    }}
                  />
                </Link>
              </div>
            ))}
        </div>
      </div>

      {showNewFolder && (
        <InputModal
          title="New Folder"
          inputValue={folderName}
          placeholder="Folder name"
          confirmText="Create"
          isConfirmDisabled={!folderName.trim()}
          isLoading={creating}
          onChange={setFolderName}
          onConfirm={handleCreateFolder}
          onClose={() => setShowNewFolder(false)}
        />
      )}
    </div>
  )
}
