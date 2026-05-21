import type { LocalDraft } from '@/types'
import type { OrderFormValues } from '@/schemas/order-form'

const INDEX_KEY = 'draft:index'

function draftKey(id: string): string {
  return `draft:${id}`
}

export function loadDraftIndex(): string[] {
  const raw = localStorage.getItem(INDEX_KEY)

  if (!raw) {
    return []
  }

  try {
    return JSON.parse(raw) as string[]
  } catch {
    return []
  }
}

function saveDraftIndex(ids: string[]): void {
  localStorage.setItem(INDEX_KEY, JSON.stringify(ids))
}

export function loadDraft(id: string): LocalDraft | null {
  const raw = localStorage.getItem(draftKey(id))
  if (!raw) return null
  try {
    return JSON.parse(raw) as LocalDraft
  } catch {
    return null
  }
}

export function loadAllDrafts(): LocalDraft[] {
  return loadDraftIndex()
    .map((id) => loadDraft(id))
    .filter((d): d is LocalDraft => d !== null)
}

export function saveDraft(draft: LocalDraft): void {
  localStorage.setItem(draftKey(draft.id), JSON.stringify(draft))
  const index = loadDraftIndex()
  if (!index.includes(draft.id)) {
    saveDraftIndex([...index, draft.id])
  }
}

export function removeDraft(id: string): void {
  localStorage.removeItem(draftKey(id))
  saveDraftIndex(loadDraftIndex().filter((i) => i !== id))
}

export function clearAllDrafts(): void {
  loadDraftIndex().forEach((id) => localStorage.removeItem(draftKey(id)))
  localStorage.removeItem(INDEX_KEY)
}

export function draftTitle(formData: Partial<OrderFormValues>): string {
  if (formData.referenceNumber?.trim()) return formData.referenceNumber
  if (formData.clientName?.trim()) return formData.clientName
  return 'New Draft'
}
