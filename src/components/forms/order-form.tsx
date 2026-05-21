import { useEffect, useRef } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CarrierCombobox } from '@/components/forms/carrier-combobox'
import {
  createDefaultFormValues,
  createDefaultStops,
  orderFormSchema,
  type OrderFormValues,
} from '@/schemas/order-form'
import { EQUIPMENT_LABELS, LOAD_TYPE_LABELS, STOP_TYPE_LABELS } from '@/lib/format'
import type { EquipmentType, LoadType, StopType } from '@/types'

interface OrderFormProps {
  defaultValues?: Partial<OrderFormValues>
  referenceNumber: string
  submitLabel: string
  formId?: string
  onSubmit: (values: OrderFormValues) => Promise<void>
  onValuesChange?: (values: Partial<OrderFormValues>) => void
  isSubmitting?: boolean
}

export function OrderForm({
  defaultValues,
  referenceNumber,
  submitLabel,
  formId,
  onSubmit,
  onValuesChange,
  isSubmitting,
}: OrderFormProps) {
  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      ...createDefaultFormValues(referenceNumber),
      ...defaultValues,
    },
    mode: 'onBlur',
  })

  const { fields, append, remove, swap } = useFieldArray({ control: form.control, name: 'stops' })
  const watchedStops = form.watch('stops')
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    const sub = form.watch((values) => {
      onValuesChange?.(values as Partial<OrderFormValues>)
    })
    return () => sub.unsubscribe()
  }, [form, onValuesChange])

  const scrollToFirstError = () => {
    const firstError = formRef.current?.querySelector('[aria-invalid="true"], .text-red-600')
    firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const handleSubmit = form.handleSubmit(
    async (values: OrderFormValues) => {
      await onSubmit(values)
    },
    () => scrollToFirstError(),
  )

  const addStop = () => {
    if (fields.length >= 5) return
    const newOrder = fields.length + 1
    append({
      id: crypto.randomUUID(),
      type: 'stop',
      order: newOrder,
      address: { city: '', state: '', zip: '' },
      appointmentType: 'fixed',
      appointmentDate: null,
    })
  }

  const totalTime = watchedStops?.filter((s) => s.appointmentDate).length ?? 0

  return (
    <form id={formId} ref={formRef} onSubmit={handleSubmit} className="space-y-8">
      <section className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">1. Client</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="clientName">Client Name *</Label>
            <Input id="clientName" {...form.register('clientName')} aria-invalid={Boolean(form.formState.errors.clientName)} />
            {form.formState.errors.clientName && (
              <p className="mt-1 text-xs text-red-600">{form.formState.errors.clientName.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="referenceNumber">Ref # *</Label>
            <Input id="referenceNumber" {...form.register('referenceNumber')} />
            {form.formState.errors.referenceNumber && (
              <p className="mt-1 text-xs text-red-600">{form.formState.errors.referenceNumber.message}</p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">2. Order</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <Label>Carrier *</Label>
            <CarrierCombobox
              value={form.watch('carrierId')}
              onChange={(id) => form.setValue('carrierId', id, { shouldValidate: true })}
              error={form.formState.errors.carrierId?.message}
            />
          </div>
          <div>
            <Label>Equipment Type *</Label>
            <Select
              value={form.watch('equipmentType')}
              onValueChange={(v) => form.setValue('equipmentType', v as EquipmentType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(EQUIPMENT_LABELS) as EquipmentType[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {EQUIPMENT_LABELS[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Load Type *</Label>
            <Select value={form.watch('loadType')} onValueChange={(v) => form.setValue('loadType', v as LoadType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(LOAD_TYPE_LABELS) as LoadType[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {LOAD_TYPE_LABELS[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="rate">Rate ($) *</Label>
            <Input id="rate" type="number" {...form.register('rate', { valueAsNumber: true })} />
            {form.formState.errors.rate && (
              <p className="mt-1 text-xs text-red-600">{form.formState.errors.rate.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="weight">Weight (lbs) *</Label>
            <Input id="weight" type="number" {...form.register('weight', { valueAsNumber: true })} />
            {form.formState.errors.weight && (
              <p className="mt-1 text-xs text-red-600">{form.formState.errors.weight.message}</p>
            )}
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <Label htmlFor="notes">Note</Label>
            <Textarea id="notes" {...form.register('notes')} rows={2} />
          </div>
        </div>
      </section>

      <section className="rounded-lg border bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">3. Stops</h2>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Stops: {fields.length} | Scheduled: {totalTime}
          </p>
        </div>
        {form.formState.errors.stops?.message && (
          <p className="mb-3 text-sm text-red-600">{String(form.formState.errors.stops.message)}</p>
        )}
        <div className="space-y-4">
          {fields.map((field, index) => (
            <div key={field.id} className="rounded-md border p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-medium">
                  {index + 1}. {STOP_TYPE_LABELS[form.watch(`stops.${index}.type`) as StopType]}
                </span>
                <div className="flex gap-1">
                  <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => swap(index, index - 1)}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={index === fields.length - 1}
                    onClick={() => swap(index, index + 1)}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={fields.length <= 2}
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <Label>Type</Label>
                  <Select
                    value={form.watch(`stops.${index}.type`)}
                    onValueChange={(v) => form.setValue(`stops.${index}.type`, v as StopType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(STOP_TYPE_LABELS) as StopType[]).map((t) => (
                        <SelectItem key={t} value={t}>
                          {STOP_TYPE_LABELS[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Location Name</Label>
                  <Input {...form.register(`stops.${index}.locationName`)} />
                </div>
                <div>
                  <Label>City *</Label>
                  <Input {...form.register(`stops.${index}.address.city`)} />
                </div>
                <div>
                  <Label>State *</Label>
                  <Input maxLength={2} {...form.register(`stops.${index}.address.state`)} />
                </div>
                <div>
                  <Label>ZIP *</Label>
                  <Input {...form.register(`stops.${index}.address.zip`)} />
                </div>
                <div>
                  <Label>Ref #</Label>
                  <Input {...form.register(`stops.${index}.refNumber`)} />
                </div>
                <div>
                  <Label>Appointment Type</Label>
                  <Select
                    value={form.watch(`stops.${index}.appointmentType`)}
                    onValueChange={(v) =>
                      form.setValue(`stops.${index}.appointmentType`, v as 'fixed' | 'window' | 'fcfs')
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fixed">Fixed</SelectItem>
                      <SelectItem value="window">Window</SelectItem>
                      <SelectItem value="fcfs">FCFS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Appointment Date & Time</Label>
                  <Input
                    type="datetime-local"
                    onChange={(e) => {
                      const val = e.target.value ? new Date(e.target.value).toISOString() : null
                      form.setValue(`stops.${index}.appointmentDate`, val)
                    }}
                    defaultValue={
                      form.watch(`stops.${index}.appointmentDate`)
                        ? new Date(form.watch(`stops.${index}.appointmentDate`)!).toISOString().slice(0, 16)
                        : ''
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Notes</Label>
                  <Input {...form.register(`stops.${index}.notes`)} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" className="mt-4" disabled={fields.length >= 5} onClick={addStop}>
          <Plus className="h-4 w-4" />
          Add New Stop
        </Button>
      </section>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}

export function orderFormToInput(values: OrderFormValues) {
  return {
    referenceNumber: values.referenceNumber,
    clientName: values.clientName,
    carrierId: values.carrierId,
    equipmentType: values.equipmentType,
    loadType: values.loadType,
    stops: values.stops.map((s, i) => ({ ...s, order: i + 1 })),
    weight: values.weight,
    rate: values.rate,
    notes: values.notes ?? '',
  }
}

export function orderToFormValues(order: import('@/types').Order): OrderFormValues {
  return {
    referenceNumber: order.referenceNumber,
    clientName: order.clientName,
    carrierId: order.carrier.id,
    equipmentType: order.equipmentType,
    loadType: order.loadType,
    stops: order.stops.map((s) => ({ ...s })),
    weight: order.weight,
    rate: order.rate,
    notes: order.notes,
  }
}

export { createDefaultStops }
