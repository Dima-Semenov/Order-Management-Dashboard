import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { OrderForm, orderFormToInput } from '@/components/forms/order-form'
import { useCreateOrderMutation } from '@/hooks/use-orders'
import { ensureDraftWorkspace, useDraftStore } from '@/stores/draft-store'
import type { OrderFormValues } from '@/schemas/order-form'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { cn } from '@/lib/utils'

const AUTO_SAVE_MS = 5000
const SAVED_INDICATOR_MS = 30_000

/** Radix portals render outside the form — ignore focus moves into them */
function isRadixOverlay(node: Node | null): boolean {
  if (!node || !(node instanceof Element)) return false
  return Boolean(
    node.closest(
      '[data-radix-popper-content-wrapper], [data-radix-select-viewport], [role="listbox"], [role="dialog"]',
    ),
  )
}

export function NewOrderPage() {
  const navigate = useNavigate()
  const createMutation = useCreateOrderMutation()
  const {
    drafts,
    activeDraftId,
    hydrated,
    hydrate,
    createDraft,
    setActiveDraft,
    persistDraft,
    closeDraft,
    clearAll,
  } = useDraftStore()

  const [clearOpen, setClearOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showSavedLabel, setShowSavedLabel] = useState(false)
  const autoSaveTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const hideLabelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latestValuesRef = useRef<Partial<OrderFormValues>>({})
  const formAreaRef = useRef<HTMLDivElement>(null)

  const hideSavedLabel = useCallback(() => {
    setShowSavedLabel(false)
    if (hideLabelTimerRef.current) {
      clearTimeout(hideLabelTimerRef.current)
      hideLabelTimerRef.current = null
    }
  }, [])

  const showSavedLabelFor30s = useCallback(() => {
    setShowSavedLabel(true)
    if (hideLabelTimerRef.current) clearTimeout(hideLabelTimerRef.current)
    hideLabelTimerRef.current = setTimeout(() => {
      setShowSavedLabel(false)
      hideLabelTimerRef.current = null
    }, SAVED_INDICATOR_MS)
  }, [])

  useEffect(() => {
    ensureDraftWorkspace()
    if (!hydrated) hydrate()
  }, [hydrate, hydrated])

  // Keep active tab valid; send user to orders when workspace is empty (e.g. deleted last draft)
  useEffect(() => {
    if (!hydrated || drafts.length === 0) {
      return
    }

    const hasActive = drafts.some((d) => d.id === activeDraftId)
    if (!hasActive) {
      setActiveDraft(drafts[0]!.id)
    }
  }, [hydrated, drafts, activeDraftId, navigate, setActiveDraft])

  const handleCloseDraft = useCallback(
    (id: string) => {
      hideSavedLabel()
      closeDraft(id)
      if (useDraftStore.getState().drafts.length === 0) {
        navigate('/orders', { replace: true })
      }
    },
    [closeDraft, hideSavedLabel, navigate],
  )

  const activeDraft = drafts.find((d) => d.id === activeDraftId)

  const persistValues = useCallback(
    (values: Partial<OrderFormValues>) => {
      if (!activeDraftId) return
      persistDraft(activeDraftId, values)
    },
    [activeDraftId, persistDraft],
  )

  // 5s auto-save only — never tied to blur
  useEffect(() => {
    if (!activeDraftId) return

    hideSavedLabel()

    autoSaveTimerRef.current = setInterval(() => {
      persistValues(latestValuesRef.current)
      showSavedLabelFor30s()
    }, AUTO_SAVE_MS)

    return () => {
      if (autoSaveTimerRef.current) {
        clearInterval(autoSaveTimerRef.current)
        autoSaveTimerRef.current = null
      }
      hideSavedLabel()
    }
  }, [activeDraftId, persistValues, hideSavedLabel, showSavedLabelFor30s])

  const handleValuesChange = (values: Partial<OrderFormValues>) => {
    latestValuesRef.current = values
  }

  const switchDraftTab = (id: string) => {
    hideSavedLabel()
    setActiveDraft(id)
  }

  // Blur: persist only — never show label
  const handleFormFocusOut = (e: React.FocusEvent<HTMLDivElement>) => {
    const next = e.relatedTarget as Node | null
    if (next && formAreaRef.current?.contains(next)) return
    if (isRadixOverlay(next)) return
    persistValues(latestValuesRef.current)
  }

  const handleSubmit = async (values: OrderFormValues) => {
    if (!activeDraftId) return
    setSubmitting(true)
    try {
      await createMutation.mutateAsync(orderFormToInput(values))
      toast.success(`Order ${values.referenceNumber} created`)
      hideSavedLabel()
      closeDraft(activeDraftId)
      if (useDraftStore.getState().drafts.length === 0) {
        navigate('/orders')
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to create order')
    } finally {
      setSubmitting(false)
    }
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[var(--color-muted-foreground)]">
        Loading workspace...
      </div>
    )
  }

  if (drafts.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-100 px-4">
        <p className="text-[var(--color-muted-foreground)]">No drafts in this workspace</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link to="/orders">Back to Orders</Link>
          </Button>
          <Button
            onClick={() => {
              hideSavedLabel()
              createDraft()
            }}
          >
            <Plus className="h-4 w-4" />
            Start new draft
          </Button>
        </div>
      </div>
    )
  }

  if (!activeDraft) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[var(--color-muted-foreground)]">
        Loading workspace...
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-100">
      <header className="border-b bg-white px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2">
          <div className="flex flex-1 flex-wrap items-center gap-1">
            {drafts.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => switchDraftTab(d.id)}
                className={cn(
                  'flex items-center gap-1 rounded-t-md border px-3 py-1.5 text-sm',
                  d.id === activeDraftId
                    ? 'border-b-white bg-white font-medium'
                    : 'border-transparent bg-slate-100 text-[var(--color-muted-foreground)]',
                )}
              >
                {d.title}
                <span
                  role="button"
                  tabIndex={0}
                  className="ml-1 rounded hover:bg-slate-200"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleCloseDraft(d.id)
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleCloseDraft(d.id)}
                >
                  <X className="h-3 w-3" />
                </span>
              </button>
            ))}
            <Button
              variant="ghost"
              size="icon"
              disabled={drafts.length >= 5}
              onClick={() => {
                hideSavedLabel()
                createDraft()
              }}
              title="New draft tab"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {showSavedLabel && (
              <span className="text-xs font-medium uppercase tracking-wide text-green-700">
                Draft saved
              </span>
            )}
            <Button variant="outline" size="sm" onClick={() => setClearOpen(true)}>
              Clear all
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => activeDraftId && handleCloseDraft(activeDraftId)}
            >
              Delete draft
            </Button>
            <Button variant="default" size="sm" form="draft-form" type="submit" disabled={submitting}>
              Submit draft
            </Button>
            <Button variant="secondary" size="sm" asChild>
              <Link to="/orders">Close</Link>
            </Button>
          </div>
        </div>
      </header>

      <div
        ref={formAreaRef}
        className="flex-1 overflow-y-auto px-4 py-6"
        onBlur={handleFormFocusOut}
      >
        <div className="mx-auto max-w-3xl">
          <OrderForm
            key={activeDraftId}
            formId="draft-form"
            referenceNumber={activeDraft.formData.referenceNumber ?? ''}
            defaultValues={activeDraft.formData as OrderFormValues}
            submitLabel="Submit draft"
            onSubmit={handleSubmit}
            onValuesChange={handleValuesChange}
            isSubmitting={submitting || createMutation.isPending}
          />
        </div>
      </div>

      <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear all drafts?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove all local drafts from this browser.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                clearAll()
                hideSavedLabel()
                createDraft()
                setClearOpen(false)
                toast.success('All drafts cleared')
              }}
            >
              Clear all
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
