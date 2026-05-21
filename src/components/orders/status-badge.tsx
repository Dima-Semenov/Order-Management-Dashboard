import { ChevronDown, Loader2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { STATUS_LABELS, getValidTransitions } from '@/lib/status-machine'
import type { OrderStatus } from '@/types'

interface StatusBadgeProps {
  status: OrderStatus
  onChange?: (status: OrderStatus) => void
  loading?: boolean
  interactive?: boolean
}

export function StatusBadge({ status, onChange, loading, interactive = true }: StatusBadgeProps) {
  const transitions = getValidTransitions(status)

  if (!interactive || transitions.length === 0 || !onChange) {
    return <Badge status={status}>{STATUS_LABELS[status]}</Badge>
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--color-ring)]"
          disabled={loading}
        >
          <Badge status={status} className="cursor-pointer">
            {loading ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : null}
            {STATUS_LABELS[status]}
            <ChevronDown className="ml-1 h-3 w-3" />
          </Badge>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {transitions.map((t) => (
          <DropdownMenuItem key={t} onClick={() => onChange(t)}>
            {STATUS_LABELS[t]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
