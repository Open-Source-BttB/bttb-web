import { Dialog, DialogActions, DialogBody, DialogDescription, DialogTitle } from '@/components/ui/catalyst/dialog'
import { Button } from '@/components/ui/catalyst/button'
import React from 'react'

interface InfoModalProps {
  isOpen: boolean
  title: string
  description: string
  checkboxLabel: string
  confirmText?: string
  optOutChecked: boolean
  onOptOutChange: (checked: boolean) => void
  onConfirm?: () => void
  onClose: () => void
}

export default function InfoModal({
  isOpen,
  title,
  description,
  checkboxLabel,
  confirmText,
  optOutChecked,
  onOptOutChange,
  onConfirm,
  onClose,
}: InfoModalProps) {
  
  const handleConfirm = () => {
    if (onConfirm) onConfirm()
    onClose()
  }

  return (
    <Dialog open={isOpen} onClose={onClose} size="md">
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription>{description}</DialogDescription>

      <DialogBody>
        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={optOutChecked}
            onChange={(event) => onOptOutChange(event.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-900"
          />
          {checkboxLabel}
        </label>
      </DialogBody>

      <DialogActions>
        {onConfirm && (
          <Button outline onClick={onClose}>
            Not now
          </Button>
        )}
        <Button color="indigo" onClick={onConfirm ? handleConfirm : onClose}>
          {confirmText ?? 'Got it'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
