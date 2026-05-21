import { addDays, subDays } from 'date-fns'
import type { Carrier, EquipmentType, LoadType, Order, OrderStatus, Stop, StopType } from '@/types'

const CITIES: { city: string; state: string; zip: string }[] = [
  { city: 'Chicago', state: 'IL', zip: '60601' },
  { city: 'Memphis', state: 'TN', zip: '38101' },
  { city: 'Dallas', state: 'TX', zip: '75201' },
  { city: 'Atlanta', state: 'GA', zip: '30301' },
  { city: 'Phoenix', state: 'AZ', zip: '85001' },
  { city: 'Denver', state: 'CO', zip: '80201' },
  { city: 'Seattle', state: 'WA', zip: '98101' },
  { city: 'Miami', state: 'FL', zip: '33101' },
  { city: 'Boston', state: 'MA', zip: '02101' },
  { city: 'Portland', state: 'OR', zip: '97201' },
  { city: 'Houston', state: 'TX', zip: '77001' },
  { city: 'Detroit', state: 'MI', zip: '48201' },
  { city: 'Nashville', state: 'TN', zip: '37201' },
  { city: 'Kansas City', state: 'MO', zip: '64101' },
  { city: 'Minneapolis', state: 'MN', zip: '55401' },
]

const CLIENTS = [
  'Acme Corp',
  'Global Logistics Inc',
  'Summit Freight',
  'Pacific Trade Co',
  'Midwest Distribution',
  'Northern Supply',
  'Coastal Imports',
  'Heartland Foods',
  'TechParts LLC',
  'BuildRight Materials',
  'FreshFarm Produce',
  'AutoParts Direct',
]

export const SEED_CARRIERS: Carrier[] = [
  { id: 'c1', name: 'FastFreight LLC', mcNumber: 'MC-123456', phone: '555-0101', rating: 4.8 },
  { id: 'c2', name: 'RoadRunner Transport', mcNumber: 'MC-234567', phone: '555-0102', rating: 4.5 },
  { id: 'c3', name: 'Eagle Haulers', mcNumber: 'MC-345678', phone: '555-0103', rating: 4.2 },
  { id: 'c4', name: 'BlueLine Carriers', mcNumber: 'MC-456789', phone: '555-0104', rating: 4.9 },
  { id: 'c5', name: 'Summit Trucking', mcNumber: 'MC-567890', phone: '555-0105', rating: 3.9 },
  { id: 'c6', name: 'IronWheel Logistics', mcNumber: 'MC-678901', phone: '555-0106', rating: 4.1 },
  { id: 'c7', name: 'CrossCountry Freight', mcNumber: 'MC-789012', phone: '555-0107', rating: 4.6 },
  { id: 'c8', name: 'Prairie Movers', mcNumber: 'MC-890123', phone: '555-0108', rating: 3.7 },
  { id: 'c9', name: 'Coastal Express', mcNumber: 'MC-901234', phone: '555-0109', rating: 4.4 },
  {
    id: 'c10',
    name: 'Mountain High Transport',
    mcNumber: 'MC-012345',
    phone: '555-0110',
    rating: 4.0,
  },
  { id: 'c11', name: 'Delta Freight Co', mcNumber: 'MC-112233', phone: '555-0111', rating: 4.3 },
  { id: 'c12', name: 'Horizon Logistics', mcNumber: 'MC-223344', phone: '555-0112', rating: 3.8 },
  { id: 'c13', name: 'StarLine Carriers', mcNumber: 'MC-334455', phone: '555-0113', rating: 4.7 },
  { id: 'c14', name: 'Thunder Road LLC', mcNumber: 'MC-445566', phone: '555-0114', rating: 4.2 },
  { id: 'c15', name: 'Nationwide Haulers', mcNumber: 'MC-556677', phone: '555-0115', rating: 3.5 },
]

const EQUIPMENT: EquipmentType[] = ['dry_van', 'reefer', 'flatbed', 'step_deck']
const LOAD_TYPES: LoadType[] = ['ftl', 'ltl']
const STATUSES: OrderStatus[] = ['pending', 'in_transit', 'delivered', 'cancelled']

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function uuid(): string {
  return crypto.randomUUID()
}

function buildStops(count: number, baseDate: Date): Stop[] {
  const types: StopType[] = ['pick_up']
  for (let i = 1; i < count - 1; i++) types.push('stop')
  types.push('drop_off')

  const usedCities = new Set<number>()
  const stops: Stop[] = []

  for (let i = 0; i < count; i++) {
    let cityIdx = randomInt(0, CITIES.length - 1)
    while (usedCities.has(cityIdx) && usedCities.size < CITIES.length) {
      cityIdx = randomInt(0, CITIES.length - 1)
    }
    usedCities.add(cityIdx)
    const city = CITIES[cityIdx]!
    stops.push({
      id: uuid(),
      type: types[i]!,
      order: i + 1,
      address: { ...city },
      locationName: `${city.city} Warehouse`,
      appointmentType: randomItem(['fixed', 'window', 'fcfs'] as const),
      appointmentDate: addDays(baseDate, i).toISOString(),
      notes: i === 0 ? 'Call ahead 30 min' : undefined,
    })
  }
  return stops
}

function buildStatusHistory(status: OrderStatus, createdAt: Date): Order['statusHistory'] {
  const history: Order['statusHistory'] = [
    { from: null, to: 'pending', changedAt: createdAt.toISOString(), note: 'Order created' },
  ]
  if (status === 'in_transit' || status === 'delivered' || status === 'cancelled') {
    history.push({
      from: 'pending',
      to: 'in_transit',
      changedAt: addDays(createdAt, 1).toISOString(),
      note: 'Picked up',
    })
  }
  if (status === 'delivered') {
    history.push({
      from: 'in_transit',
      to: 'delivered',
      changedAt: addDays(createdAt, 3).toISOString(),
    })
  }
  if (status === 'cancelled') {
    history.push({
      from: 'pending',
      to: 'cancelled',
      changedAt: addDays(createdAt, 2).toISOString(),
      note: 'Customer cancelled shipment',
    })
  }
  return history
}

export function generateSeedOrders(count = 35): Order[] {
  const orders: Order[] = []
  const year = new Date().getFullYear()

  for (let i = 0; i < count; i++) {
    const daysAgo = randomInt(1, 60)
    const createdAt = subDays(new Date(), daysAgo)
    const status = randomItem(STATUSES)
    const stopCount = randomInt(2, 5)
    const carrier = randomItem(SEED_CARRIERS)
    const updatedAt = addDays(createdAt, randomInt(0, 5))

    orders.push({
      id: uuid(),
      referenceNumber: `ORD-${year}-${String(i + 1).padStart(4, '0')}`,
      status,
      clientName: randomItem(CLIENTS),
      carrier,
      equipmentType: randomItem(EQUIPMENT),
      loadType: randomItem(LOAD_TYPES),
      stops: buildStops(stopCount, createdAt),
      weight: randomInt(5000, 45000),
      rate: randomInt(800, 5500),
      notes: i % 3 === 0 ? 'Handle with care' : '',
      statusHistory: buildStatusHistory(status, createdAt),
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    })
  }
  return orders
}
