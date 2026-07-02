import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { deleteBean } from '../db'
import { beanLabel, type Bean } from '../types/bean'
import { RoastChip } from './RoastChip'

interface BeanCardProps {
  bean: Bean
}

export function BeanCard({ bean }: BeanCardProps) {
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete() {
    const result = await deleteBean(bean.id)
    if (!result.ok) {
      setError(result.reason)
      setConfirming(false)
      return
    }
    setConfirming(false)
    setError(null)
  }

  return (
    <div className="rounded-2xl bg-white/70 p-4 shadow-[0_2px_12px_rgba(44,24,16,0.08)] transition-transform hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-serif text-lg text-espresso">{beanLabel(bean)}</p>
          <div className="mt-2">
            <RoastChip level={bean.roastLevel} size="md" />
          </div>
        </div>
        {!confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-mocha/60 transition-colors hover:bg-latte/50 hover:text-mocha"
            aria-label="Delete bean"
          >
            <Trash2 size={18} />
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-full bg-red-500 px-3 py-1.5 text-xs font-medium text-white"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirming(false)
                setError(null)
              }}
              className="rounded-full bg-latte px-3 py-1.5 text-xs font-medium text-mocha"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  )
}
