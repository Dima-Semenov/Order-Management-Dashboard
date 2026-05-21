import { useQuery } from '@tanstack/react-query'
import { getCarriers } from '@/api'

export function useCarriersQuery(search?: string) {
  return useQuery({
    queryKey: ['carriers', search ?? ''],
    queryFn: () => getCarriers({ search }),
    staleTime: 60_000,
  })
}
