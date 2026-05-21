import { create } from 'zustand'
import { clearAllDrafts, draftTitle, loadAllDrafts, removeDraft, saveDraft } from '@/lib/drafts'
import { getNextReferenceNumber } from '@/api/mock/storage'
import { createDefaultFormValues } from '@/schemas/order-form'
import type { LocalDraft } from '@/types'
import type { OrderFormValues } from '@/schemas/order-form'

const MAX_DRAFTS = 5

interface DraftStore {
  drafts: LocalDraft[]
  activeDraftId: string | null
  hydrated: boolean
  hydrate: () => void
  createDraft: () => string | null
  setActiveDraft: (id: string) => void
  updateDraftForm: (id: string, formData: Partial<OrderFormValues>) => void
  persistDraft: (id: string, formData: Partial<OrderFormValues>) => void
  closeDraft: (id: string) => void
  clearAll: () => void
  removeDraftById: (id: string) => void
}

function newDraft(): LocalDraft {
  const ref = getNextReferenceNumber()
  return {
    id: crypto.randomUUID(),
    title: 'New Draft',
    formData: createDefaultFormValues(ref),
    savedAt: new Date().toISOString(),
  }
}

export const useDraftStore = create<DraftStore>((set, get) => ({
  drafts: [],
  activeDraftId: null,
  hydrated: false,

  hydrate: () => {
    const drafts = loadAllDrafts()
    set({
      drafts,
      activeDraftId: drafts[0]?.id ?? null,
      hydrated: true,
    })
  },

  createDraft: () => {
    const { drafts } = get()
    if (drafts.length >= MAX_DRAFTS) return null
    const draft = newDraft()
    saveDraft(draft)
    set({
      drafts: [...drafts, draft],
      activeDraftId: draft.id,
    })
    return draft.id
  },

  setActiveDraft: (id) => set({ activeDraftId: id }),

  updateDraftForm: (id, formData) => {
    set((state) => ({
      drafts: state.drafts.map((d) =>
        d.id === id
          ? {
              ...d,
              formData: { ...d.formData, ...formData },
              title: draftTitle({ ...d.formData, ...formData }),
            }
          : d,
      ),
    }))
  },

  persistDraft: (id, formData) => {
    const draft = get().drafts.find((d) => d.id === id)
    if (!draft) return
    const updated: LocalDraft = {
      ...draft,
      formData,
      title: draftTitle(formData),
      savedAt: new Date().toISOString(),
    }
    saveDraft(updated)
    set((state) => ({
      drafts: state.drafts.map((d) => (d.id === id ? updated : d)),
    }))
  },

  closeDraft: (id) => {
    removeDraft(id)
    set((state) => {
      const drafts = state.drafts.filter((d) => d.id !== id)
      const activeDraftId =
        state.activeDraftId === id ? (drafts[0]?.id ?? null) : state.activeDraftId
      return { drafts, activeDraftId }
    })
  },

  clearAll: () => {
    clearAllDrafts()
    set({ drafts: [], activeDraftId: null })
  },

  removeDraftById: (id) => get().closeDraft(id),
}))

export function ensureDraftWorkspace(): void {
  const store = useDraftStore.getState()
  if (!store.hydrated) store.hydrate()
  if (store.drafts.length === 0) store.createDraft()
}

export function getActiveDraftForm(): Partial<OrderFormValues> | undefined {
  const { activeDraftId, drafts } = useDraftStore.getState()
  if (!activeDraftId) return undefined
  return drafts.find((d) => d.id === activeDraftId)?.formData
}
