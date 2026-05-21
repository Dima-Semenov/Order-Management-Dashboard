import { mockDelay, MockApiError, shouldSimulateError } from './delay'
import { getCarriersFromStore } from './storage'
import type { Carrier } from '@/types'

export async function getCarriers(params?: { search?: string }): Promise<Carrier[]> {
  await mockDelay()
  if (shouldSimulateError()) throw new MockApiError()

  let carriers = getCarriersFromStore()
  if (params?.search?.trim()) {
    const q = params.search.trim().toLowerCase()
    carriers = carriers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.mcNumber.toLowerCase().includes(q),
    )
  }
  return carriers
}
