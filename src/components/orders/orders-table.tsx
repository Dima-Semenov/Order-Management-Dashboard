import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Copy,
  Eye,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { StatusBadge } from '@/components/orders/status-badge'
import { StatusChangeDialog } from '@/components/orders/status-change-dialog'
import { useDebounce } from '@/hooks/use-debounce'
import { useDeleteOrderMutation, useOrdersQuery, useUpdateStatusMutation } from '@/hooks/use-orders'
import { useDraftStore } from '@/stores/draft-store'
import { saveDraft } from '@/lib/drafts'
import { orderToFormValues } from '@/components/forms/order-form'
import {
  EQUIPMENT_LABELS,
  formatCurrency,
  formatDate,
  getPickupDate,
  getRouteLabel,
} from '@/lib/format'
import { STATUS_LABELS } from '@/lib/status-machine'
import type { Order, OrderStatus, SortField, SortOrder } from '@/types'

const ALL_STATUSES: OrderStatus[] = ['pending', 'in_transit', 'delivered', 'cancelled']

interface OrdersTableProps {
  page: number
  pageSize: number
  sortBy?: SortField
  sortOrder?: SortOrder
  statusFilter: OrderStatus[]
  search: string
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSortChange: (field: SortField) => void
  onStatusFilterChange: (statuses: OrderStatus[]) => void
  onSearchChange: (search: string) => void
  onClearFilters: () => void
}

function SortIcon({ active, order }: { active: boolean; order?: SortOrder }) {
  if (!active) return <ArrowUpDown className="ml-1 inline h-3 w-3 opacity-40" />
  return order === 'asc' ? (
    <ArrowUp className="ml-1 inline h-3 w-3" />
  ) : (
    <ArrowDown className="ml-1 inline h-3 w-3" />
  )
}

export function OrdersTable(props: OrdersTableProps) {
  const navigate = useNavigate()
  const debouncedSearch = useDebounce(props.search, 300)
  const { data, isLoading, isError, refetch, isFetching } = useOrdersQuery({
    page: props.page,
    pageSize: props.pageSize,
    sortBy: props.sortBy,
    sortOrder: props.sortOrder,
    status: props.statusFilter.length ? props.statusFilter : undefined,
    search: debouncedSearch || undefined,
  })

  const deleteMutation = useDeleteOrderMutation()
  const statusMutation = useUpdateStatusMutation()
  const { hydrate } = useDraftStore()

  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [statusTarget, setStatusTarget] = useState<{ id: string; status: OrderStatus } | null>(null)

  const orders = data?.data ?? []
  const total = data?.total ?? 0
  const from = total === 0 ? 0 : (props.page - 1) * props.pageSize + 1
  const to = Math.min(props.page * props.pageSize, total)

  const toggleStatus = (status: OrderStatus) => {
    const next = props.statusFilter.includes(status)
      ? props.statusFilter.filter((s) => s !== status)
      : [...props.statusFilter, status]
    props.onStatusFilterChange(next)
    props.onPageChange(1)
  }

  const handleSort = (field: SortField) => props.onSortChange(field)

  const duplicateAsDraft = (order: Order) => {
    hydrate()
    const { drafts } = useDraftStore.getState()
    if (drafts.length >= 5) {
      toast.error('Maximum 5 drafts allowed')
      return
    }
    const values = orderToFormValues(order)
    values.referenceNumber = `${order.referenceNumber}-COPY`
    const draft = {
      id: crypto.randomUUID(),
      title: values.referenceNumber,
      formData: values,
      savedAt: new Date().toISOString(),
    }
    saveDraft(draft)
    useDraftStore.setState({
      drafts: [...drafts, draft],
      activeDraftId: draft.id,
    })
    toast.success('Order duplicated as draft')
    navigate('/orders/new')
  }

  const hasFilters = props.statusFilter.length > 0 || props.search.length > 0

  const SortableHead = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--color-muted-foreground)]">
      <button
        type="button"
        className="inline-flex items-center hover:text-[var(--color-foreground)]"
        onClick={() => handleSort(field)}
      >
        {children}
        <SortIcon active={props.sortBy === field} order={props.sortOrder} />
      </button>
    </th>
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4 rounded-lg border bg-white p-4">
        <div className="min-w-[200px] flex-1">
          <label className="mb-1 block text-xs font-medium">Search</label>
          <Input
            placeholder="Reference, client, carrier, city..."
            value={props.search}
            onChange={(e) => {
              props.onSearchChange(e.target.value)
              props.onPageChange(1)
            }}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Status</label>
          <div className="flex flex-wrap gap-3">
            {ALL_STATUSES.map((s) => (
              <label key={s} className="flex items-center gap-1.5 text-sm">
                <Checkbox
                  checked={props.statusFilter.includes(s)}
                  onCheckedChange={() => toggleStatus(s)}
                />
                {STATUS_LABELS[s]}
              </label>
            ))}
          </div>
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={props.onClearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-3 py-3 text-left text-xs font-medium uppercase">Reference #</th>
                <SortableHead field="status">Status</SortableHead>
                <th className="px-3 py-3 text-left text-xs font-medium uppercase">Route</th>
                <th className="px-3 py-3 text-left text-xs font-medium uppercase">Carrier</th>
                <th className="px-3 py-3 text-left text-xs font-medium uppercase">Equipment</th>
                <SortableHead field="pickupDate">Pickup Date</SortableHead>
                <SortableHead field="rate">Rate</SortableHead>
                <th className="px-3 py-3 text-left text-xs font-medium uppercase">Stops</th>
                <th className="px-3 py-3 text-right text-xs font-medium uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading &&
                Array.from({ length: props.pageSize }).map((_, i) => (
                  <tr key={i} className="border-b">
                    {Array.from({ length: 9 }).map((__, j) => (
                      <td key={j} className="px-3 py-3">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))}
              {isError && !isLoading && (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center">
                    <p className="mb-3 text-[var(--color-muted-foreground)]">
                      Failed to load orders
                    </p>
                    <Button variant="outline" onClick={() => refetch()}>
                      <RefreshCw className="h-4 w-4" />
                      Retry
                    </Button>
                  </td>
                </tr>
              )}
              {!isLoading && !isError && orders.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-6 py-12 text-center text-[var(--color-muted-foreground)]"
                  >
                    No orders found. Try adjusting filters or create a new order.
                  </td>
                </tr>
              )}
              {!isLoading &&
                !isError &&
                orders.map((order) => (
                  <tr key={order.id} className="border-b hover:bg-slate-50/80">
                    <td className="px-3 py-3 font-medium">
                      <Link
                        to={`/orders/${order.id}`}
                        className="text-[var(--color-primary)] hover:underline"
                      >
                        {order.referenceNumber}
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge
                        status={order.status}
                        loading={
                          statusMutation.isPending && statusMutation.variables?.id === order.id
                        }
                        onChange={(status) => setStatusTarget({ id: order.id, status })}
                      />
                    </td>
                    <td
                      className="px-3 py-3 max-w-[180px] truncate"
                      title={getRouteLabel(order.stops)}
                    >
                      {getRouteLabel(order.stops)}
                    </td>
                    <td className="px-3 py-3">{order.carrier.name}</td>
                    <td className="px-3 py-3">{EQUIPMENT_LABELS[order.equipmentType]}</td>
                    <td className="px-3 py-3">{formatDate(getPickupDate(order))}</td>
                    <td className="px-3 py-3">{formatCurrency(order.rate)}</td>
                    <td className="px-3 py-3">{order.stops.length}</td>
                    <td className="px-3 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => navigate(`/orders/${order.id}`)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View
                          </DropdownMenuItem>
                          {order.status === 'pending' && (
                            <DropdownMenuItem onClick={() => navigate(`/orders/${order.id}/edit`)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => duplicateAsDraft(order)}>
                            <Copy className="mr-2 h-4 w-4" />
                            Duplicate as Draft
                          </DropdownMenuItem>
                          {order.status === 'pending' && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => setDeleteId(order.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm">
          <p className="text-[var(--color-muted-foreground)]">
            Showing {from}-{to} of {total}
            {isFetching && !isLoading ? ' (updating...)' : ''}
          </p>
          <div className="flex items-center gap-3">
            <Select
              value={String(props.pageSize)}
              onValueChange={(v) => {
                props.onPageSizeChange(Number(v))
                props.onPageChange(1)
              }}
            >
              <SelectTrigger className="w-[80px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[10, 25, 50].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              disabled={props.page <= 1}
              onClick={() => props.onPageChange(props.page - 1)}
            >
              Previous
            </Button>
            <span>
              Page {props.page} of {Math.max(1, Math.ceil(total / props.pageSize))}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={props.page >= Math.ceil(total / props.pageSize)}
              onClick={() => props.onPageChange(props.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      <StatusChangeDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        targetStatus={statusTarget?.status ?? null}
        loading={statusMutation.isPending}
        onConfirm={(note) => {
          if (!statusTarget) return
          statusMutation.mutate(
            { id: statusTarget.id, status: statusTarget.status, note },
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

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete order?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Only pending orders can be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-[var(--color-destructive)]"
              onClick={() => {
                if (!deleteId) return
                deleteMutation.mutate(deleteId, {
                  onSuccess: () => {
                    toast.success('Order deleted')
                    setDeleteId(null)
                  },
                  onError: (e) => toast.error(e.message),
                })
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
