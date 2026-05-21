import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { OrderForm, orderFormToInput, orderToFormValues } from '@/components/forms/order-form'
import { useOrderQuery, useUpdateOrderMutation } from '@/hooks/use-orders'
import type { OrderFormValues } from '@/schemas/order-form'

export function EditOrderPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { data: order, isLoading, isError } = useOrderQuery(id)
  const updateMutation = useUpdateOrderMutation()

  if (isLoading) return <Skeleton className="h-96 w-full" />

  if (isError || !order) {
    return (
      <div className="py-12 text-center">
        <p className="text-[var(--color-muted-foreground)]">Order not found or failed to load</p>
        <Button variant="link" asChild>
          <Link to="/orders">Back to orders</Link>
        </Button>
      </div>
    )
  }

  if (order.status !== 'pending') {
    return (
      <div className="py-12 text-center">
        <p className="text-[var(--color-muted-foreground)]">Only pending orders can be edited</p>
        <Button variant="link" asChild>
          <Link to={`/orders/${order.id}`}>View order</Link>
        </Button>
      </div>
    )
  }

  const handleSubmit = async (values: OrderFormValues) => {
    try {
      await updateMutation.mutateAsync({ id: order.id, data: orderFormToInput(values) })
      toast.success('Order saved')
      navigate(`/orders/${order.id}`)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save')
    }
  }

  return (
    <div>
      <Link
        to={`/orders/${order.id}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--color-primary)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>
      <h1 className="mb-6 text-2xl font-bold">Edit {order.referenceNumber}</h1>
      <OrderForm
        referenceNumber={order.referenceNumber}
        defaultValues={orderToFormValues(order)}
        submitLabel="Save"
        onSubmit={handleSubmit}
        isSubmitting={updateMutation.isPending}
      />
    </div>
  )
}
