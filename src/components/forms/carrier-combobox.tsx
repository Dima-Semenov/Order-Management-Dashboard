import { useState } from 'react'
import { useDebounce } from '@/hooks/use-debounce'
import { useCarriersQuery } from '@/hooks/use-carriers'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { Carrier } from '@/types'

interface CarrierComboboxProps {
  value: string
  onChange: (carrierId: string, carrier?: Carrier) => void
  error?: string
}

export function CarrierCombobox({ value, onChange, error }: CarrierComboboxProps) {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const debouncedSearch = useDebounce(search, 300)
  const { data: carriers = [], isLoading } = useCarriersQuery(debouncedSearch)

  const selected = carriers.find((c) => c.id === value)

  return (
    <div className="relative">
      <Input
        placeholder="Search carrier by name or MC#..."
        value={open ? search : selected ? `${selected.name} (${selected.mcNumber})` : search}
        onChange={(e) => {
          setSearch(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        aria-invalid={Boolean(error)}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {open && (
        <ul className="absolute z-20 mt-1 max-h-48 w-full overflow-auto rounded-md border bg-white shadow-lg">
          {isLoading && (
            <li className="px-3 py-2 text-sm text-[var(--color-muted-foreground)]">Loading...</li>
          )}
          {!isLoading && carriers.length === 0 && (
            <li className="px-3 py-2 text-sm text-[var(--color-muted-foreground)]">
              No carriers found
            </li>
          )}
          {carriers.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={cn(
                  'w-full px-3 py-2 text-left text-sm hover:bg-[var(--color-accent)]',
                  value === c.id && 'bg-blue-50 font-medium',
                )}
                onMouseDown={(e) => {
                  e.preventDefault()
                  onChange(c.id, c)
                  setSearch('')
                  setOpen(false)
                }}
              >
                {c.name}{' '}
                <span className="text-[var(--color-muted-foreground)]">({c.mcNumber})</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
