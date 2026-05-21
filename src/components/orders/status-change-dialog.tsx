import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { STATUS_LABELS } from '@/lib/status-machine'
import type { OrderStatus } from '@/types'

interface StatusChangeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  targetStatus: OrderStatus | null
  onConfirm: (note?: string) => void
  loading?: boolean
}

export function StatusChangeDialog({
  open,
  onOpenChange,
  targetStatus,
  onConfirm,
  loading,
}: StatusChangeDialogProps) {
  const [reason, setReason] = useState('')
  const isCancel = targetStatus === 'cancelled'

  const handleConfirm = () => {
    if (isCancel && !reason.trim()) return
    onConfirm(isCancel ? reason.trim() : undefined)
    setReason('')
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {targetStatus ? `Change status to ${STATUS_LABELS[targetStatus]}` : 'Change status'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isCancel
              ? 'Cancellation requires a reason. This action cannot be undone.'
              : 'Confirm this status change for the order.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {isCancel && (
          <div className="space-y-2">
            <Label htmlFor="cancel-reason">Reason *</Label>
            <Textarea
              id="cancel-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter cancellation reason..."
              rows={3}
            />
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              handleConfirm()
            }}
            disabled={loading || (isCancel && !reason.trim())}
            className={isCancel ? 'bg-[var(--color-destructive)] hover:opacity-90' : ''}
          >
            {loading ? 'Updating...' : 'Confirm'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
