import { generateSeedOrders, SEED_CARRIERS } from './seed'
import type { Carrier, Order } from '@/types'

const STORAGE_KEY = 'tms:mock-data'

interface MockStore {
  orders: Order[]
  carriers: Carrier[]
  nextRefSequence: number
}

function loadStore(): MockStore {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw) {
    try {
      return JSON.parse(raw) as MockStore
    } catch {
      /* fall through to seed */
    }
  }
  const orders = generateSeedOrders(35)
  const store: MockStore = {
    orders,
    carriers: SEED_CARRIERS,
    nextRefSequence: orders.length + 1,
  }
  saveStore(store)
  return store
}

function saveStore(store: MockStore): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

export function getStore(): MockStore {
  return loadStore()
}

export function persistOrders(orders: Order[]): void {
  const store = loadStore()
  store.orders = orders
  saveStore(store)
}

export function persistOrder(order: Order): void {
  const store = loadStore()
  const idx = store.orders.findIndex((o) => o.id === order.id)
  if (idx >= 0) {
    store.orders[idx] = order
  } else {
    store.orders.unshift(order)
  }
  saveStore(store)
}

export function removeOrder(id: string): void {
  const store = loadStore()
  store.orders = store.orders.filter((o) => o.id !== id)
  saveStore(store)
}

export function getCarriersFromStore(): Carrier[] {
  return loadStore().carriers
}

export function getNextReferenceNumber(): string {
  const store = loadStore()
  const year = new Date().getFullYear()
  const ref = `ORD-${year}-${String(store.nextRefSequence).padStart(4, '0')}`
  store.nextRefSequence += 1
  saveStore(store)
  return ref
}
