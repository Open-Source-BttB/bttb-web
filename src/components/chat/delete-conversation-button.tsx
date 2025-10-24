'use client'

import ConfirmDialog from '@/components/ui/confirm-dialog'
import { useToast } from '@/hooks'
import { ConversationAPI } from '@/lib/api/conversation.api'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ChatConversation } from './types'

interface DeleteConversationButtonProps {
  conversation: ChatConversation
  className?: string
  onDelete: () => void
}

export default function DeleteConversationButton({ conversation, className, onDelete }: DeleteConversationButtonProps) {
  const { addToast } = useToast()
  const [showConfirm, setShowConfirm] = useState(false)

  const handleDelete = async () => {
    try {
      await ConversationAPI.deleteConversation(conversation.id)
      addToast({
        title: 'Conversation deleted',
        description: 'The conversation has been successfully deleted.',
      })
      onDelete()
    } catch (error) {
      addToast({
        title: 'Error',
        description: 'Failed to delete the conversation. Please try again.',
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
        title="Delete Conversation"
        description={
          <>
            <p>
              Are you sure you want to delete this conversation? This action cannot be undone and all messages in this
              conversation will be permanently removed.
            </p>
            <p className="mt-2">
              Conversation: <span className="font-bold">"{conversation.name}"</span>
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
