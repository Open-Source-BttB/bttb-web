'use client'

import ConfirmDialog from '@/components/ui/confirm-dialog'
import { useToast } from '@/hooks'
import { FoldersAPI } from '@/lib/api/folders.api'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ChatFolder } from './types'

export default function DeleteFolderButton({
  folder,
  className,
  onDelete,
}: {
  folder: ChatFolder
  className?: string
  onDelete: () => void
}) {
  const { addToast } = useToast()
  const [showConfirm, setShowConfirm] = useState(false)

  const handleDelete = async () => {
    try {
      await FoldersAPI.delete(folder.id)
      addToast({
        title: 'Folder deleted',
        description: 'The folder has been successfully deleted.',
      })
      onDelete()
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to delete the folder. Please try again.',
        variant: 'destructive',
      })
    }
  }

  return (
    <>
      <button className={className} onClick={() => setShowConfirm(true)}>
        <Trash2 className="h-4 w-4" />
        <span>Delete</span>
      </button>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Folder"
        description={
          <>
            <p>
              Are you sure you want to delete this folder? This action cannot be undone and all conversations and
              folders found in this folder will be permanently removed.
            </p>
            <p className="mt-2">
              Folder: <span className="font-bold">"{folder.name}"</span>
            </p>
          </>
        }
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </>
  )
}
