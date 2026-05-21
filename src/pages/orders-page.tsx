import { useState } from 'react'
import { OrdersTable } from '@/components/orders/orders-table'
import { LocalDraftsSection } from '@/components/orders/local-drafts'
import type { OrderStatus, SortField, SortOrder } from '@/types'

export function OrdersPage() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [sortBy, setSortBy] = useState<SortField | undefined>('pickupDate')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  const [statusFilter, setStatusFilter] = useState<OrderStatus[]>([])
  const [search, setSearch] = useState('')

  const handleSortChange = (field: SortField) => {
    if (sortBy === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(field)
      setSortOrder('asc')
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Manage shipments, track status, and resume local drafts
          </p>
        </div>
      </div>
      <LocalDraftsSection />
      <OrdersTable
        page={page}
        pageSize={pageSize}
        sortBy={sortBy}
        sortOrder={sortOrder}
        statusFilter={statusFilter}
        search={search}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onSortChange={handleSortChange}
        onStatusFilterChange={setStatusFilter}
        onSearchChange={setSearch}
        onClearFilters={() => {
          setStatusFilter([])
          setSearch('')
          setPage(1)
        }}
      />
    </div>
  )
}
