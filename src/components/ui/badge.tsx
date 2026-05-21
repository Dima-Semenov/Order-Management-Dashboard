import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import type { OrderStatus } from '@/types'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        pending: 'border-amber-200 bg-amber-50 text-amber-800',
        in_transit: 'border-blue-200 bg-blue-50 text-blue-800',
        delivered: 'border-green-200 bg-green-50 text-green-800',
        cancelled: 'border-red-200 bg-red-50 text-red-800',
        default:
          'border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-foreground)]',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {
  status?: OrderStatus
}

export function Badge({ className, variant, status, ...props }: BadgeProps) {
  const v = status ?? variant
  return (
    <div className={cn(badgeVariants({ variant: v as typeof variant }), className)} {...props} />
  )
}
