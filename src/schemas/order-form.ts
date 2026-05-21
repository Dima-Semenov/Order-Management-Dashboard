import { z } from 'zod'

const addressSchema = z.object({
  city: z.string().min(1, 'City is required'),
  state: z
    .string()
    .min(2, 'State is required')
    .max(2, 'Use 2-letter state code')
    .transform((v) => v.toUpperCase()),
  zip: z.string().regex(/^\d{5}(-\d{4})?$/, 'Invalid ZIP code'),
})

const stopSchema = z.object({
  id: z.string(),
  type: z.enum(['pick_up', 'drop_off', 'stop']),
  order: z.number(),
  address: addressSchema,
  locationName: z.string().optional(),
  refNumber: z.string().optional(),
  appointmentType: z.enum(['fixed', 'window', 'fcfs']),
  appointmentDate: z.string().nullable(),
  notes: z.string().optional(),
})

export const orderFormSchema = z.object({
  referenceNumber: z.string().min(1, 'Reference number is required'),
  clientName: z.string().min(1, 'Client name is required'),
  carrierId: z.string().min(1, 'Carrier is required'),
  equipmentType: z.enum(['dry_van', 'reefer', 'flatbed', 'step_deck']),
  loadType: z.enum(['ftl', 'ltl']),
  stops: z
    .array(stopSchema)
    .min(2, 'At least 2 stops required')
    .max(5, 'Maximum 5 stops allowed')
    .refine((stops) => stops.some((s) => s.type === 'pick_up'), {
      message: 'At least one Pick Up stop is required',
    })
    .refine((stops) => stops.some((s) => s.type === 'drop_off'), {
      message: 'At least one Drop Off stop is required',
    }),
  weight: z.number({ error: 'Weight is required' }).positive('Weight must be positive'),
  rate: z.number({ error: 'Rate is required' }).positive('Rate must be positive'),
  notes: z.string(),
})

export type OrderFormValues = z.infer<typeof orderFormSchema>

export function createDefaultStops(): OrderFormValues['stops'] {
  return [
    {
      id: crypto.randomUUID(),
      type: 'pick_up',
      order: 1,
      address: { city: '', state: '', zip: '' },
      appointmentType: 'fixed',
      appointmentDate: null,
    },
    {
      id: crypto.randomUUID(),
      type: 'drop_off',
      order: 2,
      address: { city: '', state: '', zip: '' },
      appointmentType: 'fixed',
      appointmentDate: null,
    },
  ]
}

export function createDefaultFormValues(referenceNumber: string): OrderFormValues {
  return {
    referenceNumber,
    clientName: '',
    carrierId: '',
    equipmentType: 'dry_van',
    loadType: 'ftl',
    stops: createDefaultStops(),
    weight: 0,
    rate: 0,
    notes: '',
  }
}
