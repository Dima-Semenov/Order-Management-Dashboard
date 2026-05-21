import { Link, Outlet, useLocation } from 'react-router-dom'
import { Package, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function AppLayout() {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b bg-white shadow-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/orders"
            className="flex items-center gap-2 font-semibold text-[var(--color-primary)]"
          >
            <Package className="h-5 w-5" />
            TMS Orders
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              to="/orders"
              className={cn(
                'text-sm font-medium transition-colors hover:text-[var(--color-primary)]',
                location.pathname.startsWith('/orders') && !location.pathname.includes('/new')
                  ? 'text-[var(--color-primary)]'
                  : 'text-[var(--color-muted-foreground)]',
              )}
            >
              Orders
            </Link>
            <Button size="sm" asChild>
              <Link to="/orders/new">
                <Plus className="h-4 w-4" />
                New Order
              </Link>
            </Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
