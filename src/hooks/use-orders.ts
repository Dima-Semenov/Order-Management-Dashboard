import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createOrder,
  deleteOrder,
  getOrder,
  getOrders,
  updateOrder,
  updateOrderStatus,
} from '@/api'
import type { CreateOrderInput, GetOrdersParams, OrderStatus } from '@/types'

export const orderKeys = {
  all: ['orders'] as const,
  list: (params: GetOrdersParams) => [...orderKeys.all, 'list', params] as const,
  detail: (id: string) => [...orderKeys.all, 'detail', id] as const,
}

export function useOrdersQuery(params: GetOrdersParams) {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () => getOrders(params),
    placeholderData: (prev) => prev,
  })
}

export function useOrderQuery(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => getOrder(id),
    enabled: Boolean(id),
  })
}

export function useCreateOrderMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateOrderInput) => createOrder(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.all }),
  })
}

export function useUpdateOrderMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateOrderInput }) => updateOrder(id, data),
    onSuccess: (order) => {
      qc.invalidateQueries({ queryKey: orderKeys.all })
      qc.setQueryData(orderKeys.detail(order.id), order)
    },
  })
}

export function useDeleteOrderMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.all }),
  })
}

export function useUpdateStatusMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: OrderStatus; note?: string }) =>
      updateOrderStatus(id, status, note),
    onSuccess: (order) => {
      qc.invalidateQueries({ queryKey: orderKeys.all })
      qc.setQueryData(orderKeys.detail(order.id), order)
    },
  })
}
