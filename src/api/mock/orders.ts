import { mockDelay, MockApiError, shouldSimulateError } from './delay'
import { getNextReferenceNumber, getStore, persistOrder, removeOrder } from './storage'
import { canTransition } from '@/lib/status-machine'
import { getPickupDate } from '@/lib/format'
import type {
  CreateOrderInput,
  GetOrdersParams,
  Order,
  OrderStatus,
  PaginatedOrders,
  SortField,
} from '@/types'

function withDelay<T>(fn: () => T): Promise<T> {
  return mockDelay().then(() => {
    if (shouldSimulateError()) throw new MockApiError()
    return fn()
  })
}

function sortOrders(orders: Order[], sortBy?: SortField, sortOrder?: 'asc' | 'desc'): Order[] {
  if (!sortBy) return orders
  const dir = sortOrder === 'desc' ? -1 : 1
  return [...orders].sort((a, b) => {
    let cmp = 0
    switch (sortBy) {
      case 'rate':
        cmp = a.rate - b.rate
        break
      case 'status':
        cmp = a.status.localeCompare(b.status)
        break
      case 'referenceNumber':
        cmp = a.referenceNumber.localeCompare(b.referenceNumber)
        break
      case 'pickupDate': {
        const da = getPickupDate(a)
        const db = getPickupDate(b)
        cmp = (da ?? '').localeCompare(db ?? '')
        break
      }
    }
    return cmp * dir
  })
}

export async function getOrders(params: GetOrdersParams): Promise<PaginatedOrders> {
  return withDelay(() => {
    let orders = getStore().orders

    if (params.status?.length) {
      orders = orders.filter((o) => params.status!.includes(o.status))
    }

    if (params.search?.trim()) {
      const q = params.search.trim().toLowerCase()
      orders = orders.filter(
        (o) =>
          o.referenceNumber.toLowerCase().includes(q) ||
          o.clientName.toLowerCase().includes(q) ||
          o.carrier.name.toLowerCase().includes(q) ||
          o.stops.some((s) => s.address.city.toLowerCase().includes(q)),
      )
    }

    orders = sortOrders(orders, params.sortBy, params.sortOrder)
    const total = orders.length
    const start = (params.page - 1) * params.pageSize
    const data = orders.slice(start, start + params.pageSize)
    return { data, total }
  })
}

export async function getOrder(id: string): Promise<Order> {
  return withDelay(() => {
    const order = getStore().orders.find((o) => o.id === id)
    if (!order) throw new MockApiError('Order not found')
    return order
  })
}

export async function createOrder(data: CreateOrderInput): Promise<Order> {
  return withDelay(() => {
    const store = getStore()
    const carrier = store.carriers.find((c) => c.id === data.carrierId)
    if (!carrier) throw new MockApiError('Carrier not found')

    const now = new Date().toISOString()
    const order: Order = {
      id: crypto.randomUUID(),
      referenceNumber: data.referenceNumber || getNextReferenceNumber(),
      status: 'pending',
      clientName: data.clientName,
      carrier,
      equipmentType: data.equipmentType,
      loadType: data.loadType,
      stops: data.stops.map((s) => ({ ...s })),
      weight: data.weight,
      rate: data.rate,
      notes: data.notes ?? '',
      statusHistory: [{ from: null, to: 'pending', changedAt: now, note: 'Order created' }],
      createdAt: now,
      updatedAt: now,
    }
    persistOrder(order)
    return order
  })
}

export async function updateOrder(id: string, data: CreateOrderInput): Promise<Order> {
  return withDelay(() => {
    const store = getStore()
    const existing = store.orders.find((o) => o.id === id)
    if (!existing) throw new MockApiError('Order not found')
    if (existing.status !== 'pending') throw new MockApiError('Only pending orders can be edited')

    const carrier = store.carriers.find((c) => c.id === data.carrierId)
    if (!carrier) throw new MockApiError('Carrier not found')

    const updated: Order = {
      ...existing,
      referenceNumber: data.referenceNumber,
      clientName: data.clientName,
      carrier,
      equipmentType: data.equipmentType,
      loadType: data.loadType,
      stops: data.stops.map((s) => ({ ...s })),
      weight: data.weight,
      rate: data.rate,
      notes: data.notes ?? '',
      updatedAt: new Date().toISOString(),
    }
    persistOrder(updated)
    return updated
  })
}

export async function deleteOrder(id: string): Promise<void> {
  return withDelay(() => {
    const order = getStore().orders.find((o) => o.id === id)
    if (!order) throw new MockApiError('Order not found')
    if (order.status !== 'pending') throw new MockApiError('Only pending orders can be deleted')
    removeOrder(id)
  })
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  note?: string,
): Promise<Order> {
  return withDelay(() => {
    const store = getStore()
    const order = store.orders.find((o) => o.id === id)
    if (!order) throw new MockApiError('Order not found')
    if (!canTransition(order.status, status)) {
      throw new MockApiError(`Cannot transition from ${order.status} to ${status}`)
    }

    const now = new Date().toISOString()
    const updated: Order = {
      ...order,
      status,
      statusHistory: [
        ...order.statusHistory,
        { from: order.status, to: status, changedAt: now, note },
      ],
      updatedAt: now,
    }
    persistOrder(updated)
    return updated
  })
}

export async function resetMockData(): Promise<void> {
  localStorage.removeItem('tms:mock-data')
  getStore()
}
