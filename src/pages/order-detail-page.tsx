import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, RefreshCw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/orders/status-badge'
import { StatusChangeDialog } from '@/components/orders/status-change-dialog'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useDeleteOrderMutation, useOrderQuery, useUpdateStatusMutation } from '@/hooks/use-orders'
import {
  EQUIPMENT_LABELS,
  LOAD_TYPE_LABELS,
  STOP_TYPE_LABELS,
  formatAddress,
  formatCurrency,
  formatDateTime,
  formatWeight,
  getRouteLabel,
} from '@/lib/format'
import { STATUS_LABELS, getValidTransitions } from '@/lib/status-machine'
import type { OrderStatus } from '@/types'

export function OrderDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { data: order, isLoading, isError, refetch } = useOrderQuery(id)
  const deleteMutation = useDeleteOrderMutation()
  const statusMutation = useUpdateStatusMutation()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [statusTarget, setStatusTarget] = useState<OrderStatus | null>(null)

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (isError || !order) {
    return (
      <div className="py-12 text-center">
        <p className="mb-4 text-[var(--color-muted-foreground)]">Failed to load order</p>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </div>
    )
  }

  const sortedStops = [...order.stops].sort((a, b) => a.order - b.order)
  const transitions = getValidTransitions(order.status)

  return (
    <div className="space-y-6">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1 text-sm text-[var(--color-primary)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{order.referenceNumber}</h1>
            <StatusBadge
              status={order.status}
              loading={statusMutation.isPending}
              onChange={(s) => setStatusTarget(s)}
            />
          </div>
          <p className="mt-1 text-[var(--color-muted-foreground)]">{getRouteLabel(order.stops)}</p>
        </div>
        <div className="flex gap-2">
          {order.status === 'pending' && (
            <Button variant="outline" asChild>
              <Link to={`/orders/${order.id}/edit`}>
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
            </Button>
          )}
          {order.status === 'pending' && (
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 rounded-lg border bg-white p-6 shadow-sm sm:grid-cols-2">
        <div>
          <p className="text-xs uppercase text-[var(--color-muted-foreground)]">Client</p>
          <p className="font-medium">{order.clientName}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-[var(--color-muted-foreground)]">Carrier</p>
          <p className="font-medium">
            {order.carrier.name} ({order.carrier.mcNumber})
          </p>
        </div>
        <div>
          <p className="text-xs uppercase text-[var(--color-muted-foreground)]">Equipment</p>
          <p className="font-medium">{EQUIPMENT_LABELS[order.equipmentType]}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-[var(--color-muted-foreground)]">Type</p>
          <p className="font-medium">{LOAD_TYPE_LABELS[order.loadType]}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-[var(--color-muted-foreground)]">Rate</p>
          <p className="font-medium">{formatCurrency(order.rate)}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-[var(--color-muted-foreground)]">Weight</p>
          <p className="font-medium">{formatWeight(order.weight)}</p>
        </div>
        {order.notes && (
          <div className="sm:col-span-2">
            <p className="text-xs uppercase text-[var(--color-muted-foreground)]">Notes</p>
            <p>{order.notes}</p>
          </div>
        )}
      </div>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Stops ({sortedStops.length})</h2>
        <div className="relative space-y-0">
          {sortedStops.map((stop, i) => (
            <div key={stop.id} className="relative flex gap-4 pb-8 last:pb-0">
              <div className="flex flex-col items-center">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">
                  {i + 1}
                </div>
                {i < sortedStops.length - 1 && (
                  <div className="mt-1 w-0.5 flex-1 bg-[var(--color-border)]" />
                )}
              </div>
              <div className="flex-1 rounded-md border p-4">
                <p className="font-medium">{STOP_TYPE_LABELS[stop.type]}</p>
                <p className="text-sm">{formatAddress(stop)}</p>
                {stop.locationName && (
                  <p className="text-sm text-[var(--color-muted-foreground)]">
                    {stop.locationName}
                  </p>
                )}
                <p className="mt-1 text-sm">
                  {formatDateTime(stop.appointmentDate)} · {stop.appointmentType.toUpperCase()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Status History</h2>
        <div className="space-y-4">
          {[...order.statusHistory].reverse().map((entry, i) => (
            <div key={`${entry.changedAt}-${entry.to}`} className="relative flex gap-4 pl-2">
              <div
                className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${
                  i === 0
                    ? 'bg-[var(--color-primary)] ring-4 ring-blue-100'
                    : 'bg-[var(--color-muted)]'
                }`}
              />
              <div className={i === 0 ? 'font-medium' : ''}>
                <p>
                  {entry.from ? `${STATUS_LABELS[entry.from]} → ` : 'Created → '}
                  <Badge status={entry.to} className="ml-1 inline-flex">
                    {STATUS_LABELS[entry.to]}
                  </Badge>
                </p>
                <p className="text-sm text-[var(--color-muted-foreground)]">
                  {formatDateTime(entry.changedAt)}
                  {entry.note ? ` — ${entry.note}` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
        {transitions.length > 0 && (
          <div className="mt-6 max-w-xs">
            <Select onValueChange={(v) => setStatusTarget(v as OrderStatus)}>
              <SelectTrigger>
                <SelectValue placeholder="Change status..." />
              </SelectTrigger>
              <SelectContent>
                {transitions.map((t) => (
                  <SelectItem key={t} value={t}>
                    {STATUS_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <StatusChangeDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        targetStatus={statusTarget}
        loading={statusMutation.isPending}
        onConfirm={(note) => {
          if (!statusTarget) return
          statusMutation.mutate(
            { id: order.id, status: statusTarget, note },
            {
              onSuccess: () => {
                toast.success('Status updated')
                setStatusTarget(null)
              },
              onError: (e) => toast.error(e.message),
            },
          )
        }}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {order.referenceNumber}?</AlertDialogTitle>
            <AlertDialogDescription>
              This pending order will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-[var(--color-destructive)]"
              onClick={() =>
                deleteMutation.mutate(order.id, {
                  onSuccess: () => {
                    toast.success('Order deleted')
                    navigate('/orders')
                  },
                  onError: (e) => toast.error(e.message),
                })
              }
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
