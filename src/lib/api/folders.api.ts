import { ChatFolder, FolderContent } from '@/components/chat/types'
import { api } from './api'

interface CreateFolderRequest {
  name: string
  agent_id: string
  parent_id?: string
}

export const FoldersAPI = {
  // List folders
  listFolders: async (agentId: string, parentId: string | null = null): Promise<ChatFolder[]> => {
    const params = new URLSearchParams()
    params.set('agent_id', agentId)
    if (parentId) params.set('parent_id', parentId)
    const path = `/folders?${params.toString()}`
    try {
      const data = await api.get<ChatFolder[]>(path)
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error('Error getting folders:', error)
      throw error
    }
  },

  // List folder content (folders + conversations)
  listFolderContent: async (
    agentId: string,
    parentId: string | null = null,
    isAlias: boolean = false
  ): Promise<FolderContent> => {
    const params = new URLSearchParams()
    if (parentId) params.set('parent_id', parentId)
    if (isAlias) params.set('is_alias', 'true')
    const path = `/agents/${agentId}/conversations?${params.toString()}`
    try {
      const data = await api.get<FolderContent>(path)
      return {
        folders: Array.isArray(data?.folders) ? data.folders : [],
        conversations: Array.isArray(data?.conversations) ? data.conversations : [],
      }
    } catch (error) {
      console.error('Error getting folder content:', error)
      throw error
    }
  },

  // Create folder
  create: async (agentId: string, name: string, parentId: string | null): Promise<ChatFolder> => {
    const payload: CreateFolderRequest = { name, agent_id: agentId }
    if (parentId !== null) payload.parent_id = parentId
    try {
      return api.post<ChatFolder>('/folders', payload)
    } catch (error) {
      console.error('Error creating folder:', error)
      throw error
    }
  },

  // Update folder
  update: async (id: string, name: string, parentId?: string | null): Promise<ChatFolder> => {
    const payload: { name?: string; parent_id?: string | null } = {}
    if (name) payload.name = name
    if (parentId !== undefined) payload.parent_id = parentId
    try {
      return api.put<ChatFolder>(`/folders/${id}`, payload)
    } catch (error) {
      console.error('Error updating folder:', error)
      throw error
    }
  },

  // Delete folder
  delete: async (id: string): Promise<void> => {
    try {
      return api.delete(`/folders/${id}`)
    } catch (error) {
      console.error('Error deleting folder:', error)
      throw error
    }
  },

  // Move folder to a new parent (null for root)
  moveFolder: async (id: string, parentId: string | null): Promise<void> => {
    try {
      return api.post(`/folders/${id}/move`, {
        parent_id: parentId,
      })
    } catch (error) {
      console.error('Error moving folder:', error)
      throw error
    }
  },
}
