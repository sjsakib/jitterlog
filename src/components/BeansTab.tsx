import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useBeans } from '../hooks/useBeans'
import { AddBeanSheet } from './AddBeanSheet'
import { BeanCard } from './BeanCard'
import { EmptyState } from './EmptyState'

export function BeansTab() {
  const beans = useBeans() ?? []
  const [sheetOpen, setSheetOpen] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-espresso">Your Beans</h1>
          <p className="mt-1 text-sm text-mocha">Your coffee library</p>
        </div>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="flex min-h-11 items-center gap-2 rounded-full bg-caramel px-4 py-2 text-sm font-semibold text-white shadow-md transition-transform active:scale-95"
        >
          <Plus size={16} />
          Add bean
        </button>
      </div>

      {beans.length === 0 ? (
        <EmptyState
          title="No beans yet"
          subtitle="Add your first bag to start logging shots"
          action={
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="mt-4 rounded-full bg-caramel px-6 py-3 text-sm font-semibold text-white"
            >
              Add your first bean
            </button>
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {beans.map((bean, i) => (
            <div
              key={bean.id}
              className="animate-[fadeIn_0.3s_ease-out_both]"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <BeanCard bean={bean} />
            </div>
          ))}
        </div>
      )}

      <AddBeanSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </div>
  )
}
