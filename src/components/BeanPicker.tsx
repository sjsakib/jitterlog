import { useEffect, useState } from 'react'
import { ChevronDown, Plus } from 'lucide-react'
import { getLastBeanId } from '../db'
import { useBeans } from '../hooks/useBeans'
import { beanLabel, type Bean } from '../types/bean'
import { AddBeanSheet } from './AddBeanSheet'
import { RoastChip } from './RoastChip'

interface BeanPickerProps {
  value: string | null
  onChange: (beanId: string) => void
  error?: string
}

export function BeanPicker({ value, onChange, error }: BeanPickerProps) {
  const beans = useBeans() ?? []
  const [sheetOpen, setSheetOpen] = useState(false)
  const selected = beans.find((b) => b.id === value)

  useEffect(() => {
    if (!value && beans.length > 0) {
      const lastId = getLastBeanId()
      const lastBean = lastId ? beans.find((b) => b.id === lastId) : undefined
      onChange((lastBean ?? beans[0]).id)
    }
  }, [beans, value, onChange])

  function handleAdded(bean: Bean) {
    onChange(bean.id)
  }

  if (beans.length === 0) {
    return (
      <>
        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
            Bean
          </label>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="flex w-full min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-caramel/50 bg-latte/30 py-3 text-caramel transition-colors hover:bg-latte/50"
          >
            <Plus size={18} />
            Add your first bean
          </button>
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
        <AddBeanSheet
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
          Bean
        </label>
        <div className="relative">
          <select
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            className={`w-full appearance-none rounded-2xl bg-latte/60 py-3.5 pl-4 pr-10 font-medium text-espresso outline-none transition-shadow focus:ring-2 focus:ring-caramel ${
              error ? 'ring-2 ring-red-400' : ''
            }`}
          >
            {beans.map((bean) => (
              <option key={bean.id} value={bean.id}>
                {beanLabel(bean)} · {bean.roastLevel}
              </option>
            ))}
          </select>
          <ChevronDown
            size={18}
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-mocha"
          />
        </div>
        {selected && (
          <div className="mt-2 flex items-center gap-2">
            <RoastChip level={selected.roastLevel} />
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="text-sm text-caramel hover:underline"
            >
              + Add bean
            </button>
          </div>
        )}
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
      <AddBeanSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onAdded={handleAdded}
      />
    </>
  )
}
