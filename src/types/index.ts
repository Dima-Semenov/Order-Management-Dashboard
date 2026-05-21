export type OrderStatus = 'pending' | 'in_transit' | 'delivered' | 'cancelled'

export type EquipmentType = 'dry_van' | 'reefer' | 'flatbed' | 'step_deck'

export type LoadType = 'ftl' | 'ltl'

export type StopType = 'pick_up' | 'drop_off' | 'stop'

export type AppointmentType = 'fixed' | 'window' | 'fcfs'

export interface Carrier {
  id: string
  name: string
  mcNumber: string
  phone: string
  rating: number
}

export interface Address {
  city: string
  state: string
  zip: string
}

export interface Stop {
  id: string
  type: StopType
  order: number
  address: Address
  locationName?: string
  refNumber?: string
  appointmentType: AppointmentType
  appointmentDate: string | null
  notes?: string
}

export interface StatusChange {
  from: OrderStatus | null
  to: OrderStatus
  changedAt: string
  note?: string
}

export interface Order {
  id: string
  referenceNumber: string
  status: OrderStatus
  clientName: string
  carrier: Carrier
  equipmentType: EquipmentType
  loadType: LoadType
  stops: Stop[]
  weight: number
  rate: number
  notes: string
  statusHistory: StatusChange[]
  createdAt: string
  updatedAt: string
}

export interface LocalDraft {
  id: string
  title: string
  formData: Partial<CreateOrderInput>
  savedAt: string
}

export interface CreateOrderInput {
  referenceNumber: string
  clientName: string
  carrierId: string
  equipmentType: EquipmentType
  loadType: LoadType
  stops: StopInput[]
  weight: number
  rate: number
  notes: string
}

export interface StopInput {
  id: string
  type: StopType
  order: number
  address: Address
  locationName?: string
  refNumber?: string
  appointmentType: AppointmentType
  appointmentDate: string | null
  notes?: string
}

export type SortField = 'pickupDate' | 'rate' | 'status' | 'referenceNumber'
export type SortOrder = 'asc' | 'desc'

export interface GetOrdersParams {
  page: number
  pageSize: number
  sortBy?: SortField
  sortOrder?: SortOrder
  status?: OrderStatus[]
  search?: string
}

export interface PaginatedOrders {
  data: Order[]
  total: number
}
