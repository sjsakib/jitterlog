import { useEffect, useState } from 'react'
import { ChevronDown, Plus } from 'lucide-react'
import { getLastGrinderId } from '../db'
import { useGrinders } from '../hooks/useGrinders'
import { grinderLabel, type Grinder } from '../types/grinder'
import { AddGrinderSheet } from './AddGrinderSheet'

interface GrinderPickerProps {
  value: string | null
  onChange: (grinderId: string | null) => void
  optional?: boolean
}

export function GrinderPicker({ value, onChange, optional = true }: GrinderPickerProps) {
  const grinders = useGrinders() ?? []
  const [sheetOpen, setSheetOpen] = useState(false)

  useEffect(() => {
    if (!value && grinders.length > 0) {
      const lastId = getLastGrinderId()
      const lastGrinder = lastId ? grinders.find((g) => g.id === lastId) : undefined
      onChange((lastGrinder ?? grinders[0]).id)
    }
  }, [grinders, value, onChange])

  function handleAdded(grinder: Grinder) {
    onChange(grinder.id)
  }

  if (grinders.length === 0) {
    return (
      <>
        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
            Grinder {optional && <span className="normal-case text-mocha/60">(optional)</span>}
          </label>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="flex w-full min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-caramel/50 bg-latte/30 py-3 text-caramel transition-colors hover:bg-latte/50"
          >
            <Plus size={18} />
            Add your first grinder
          </button>
        </div>
        <AddGrinderSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          onAdded={handleAdded}
        />
      </>
    )
  }

  return (
    <>
      <div>
        <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
          Grinder {optional && <span className="normal-case text-mocha/60">(optional)</span>}
        </label>
        <div className="relative">
          <select
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value || null)}
            className="w-full appearance-none rounded-2xl bg-latte/60 py-3.5 pl-4 pr-10 font-medium text-espresso outline-none transition-shadow focus:ring-2 focus:ring-caramel"
          >
            {optional && <option value="">None</option>}
            {grinders.map((grinder) => (
              <option key={grinder.id} value={grinder.id}>
                {grinderLabel(grinder)}
              </option>
            ))}
          </select>
          <ChevronDown
            size={18}
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-mocha"
          />
        </div>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="mt-2 text-sm text-caramel hover:underline"
        >
          + Add grinder
        </button>
      </div>
      <AddGrinderSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onAdded={handleAdded}
      />
    </>
  )
}
