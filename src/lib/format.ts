import { format, parseISO } from 'date-fns'
import type { EquipmentType, LoadType, Order, Stop, StopType } from '@/types'

export const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  dry_van: 'Dry Van',
  reefer: 'Reefer',
  flatbed: 'Flatbed',
  step_deck: 'Step Deck',
}

export const LOAD_TYPE_LABELS: Record<LoadType, string> = {
  ftl: 'FTL',
  ltl: 'LTL',
}

export const STOP_TYPE_LABELS: Record<StopType, string> = {
  pick_up: 'Pick Up',
  drop_off: 'Drop Off',
  stop: 'Stop',
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatWeight(weight: number): string {
  return `${weight.toLocaleString()} lbs`
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return '—'
  return format(parseISO(iso), 'MMM d, h:mm a')
}

export function formatDate(iso: string | null): string {
  if (!iso) return '—'
  return format(parseISO(iso), 'MMM d, yyyy')
}

export function formatAddress(stop: Stop): string {
  const { city, state, zip } = stop.address
  return `${city}, ${state} ${zip}`
}

export function getRouteLabel(stops: Stop[]): string {
  const sorted = [...stops].sort((a, b) => a.order - b.order)
  if (sorted.length === 0) return '—'
  const first = sorted[0]!
  const last = sorted[sorted.length - 1]!
  const extra =
    sorted.length > 2 ? ` (+${sorted.length - 2} stop${sorted.length > 3 ? 's' : ''})` : ''
  return `${first.address.city} → ${last.address.city}${extra}`
}

export function getPickupDate(order: Order): string | null {
  const pickup = order.stops
    .filter((s) => s.type === 'pick_up')
    .sort((a, b) => a.order - b.order)[0]
  return (
    pickup?.appointmentDate ??
    order.stops.sort((a, b) => a.order - b.order)[0]?.appointmentDate ??
    null
  )
}

export function generateReferenceNumber(sequence: number): string {
  const year = new Date().getFullYear()
  return `ORD-${year}-${String(sequence).padStart(4, '0')}`
}
