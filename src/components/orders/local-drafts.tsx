import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileEdit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useDraftStore } from '@/stores/draft-store'
import { formatDate } from '@/lib/format'

export function LocalDraftsSection() {
  const navigate = useNavigate()
  const { drafts, hydrate, removeDraftById, setActiveDraft } = useDraftStore()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  if (drafts.length === 0) return null

  return (
    <Card className="mb-6 border-dashed border-amber-300 bg-amber-50/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base text-amber-900">Local Drafts</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        {drafts.map((draft) => (
          <div
            key={draft.id}
            className="flex items-center gap-3 rounded-md border border-amber-200 bg-white px-4 py-2 shadow-sm"
          >
            <div>
              <p className="font-medium text-sm">{draft.title}</p>
              <p className="text-xs text-[var(--color-muted-foreground)]">
                Saved {formatDate(draft.savedAt)}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setActiveDraft(draft.id)
                navigate('/orders/new')
              }}
            >
              <FileEdit className="h-3 w-3" />
              Resume
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                removeDraftById(draft.id)
                toast.success('Draft discarded')
              }}
            >
              <Trash2 className="h-3 w-3 text-red-600" />
              Discard
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
