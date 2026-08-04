import { useState } from 'react'
import { Filter } from 'lucide-react'
import { useBeans } from '../hooks/useBeans'
import { beanLabel } from '../types/bean'
import type { Shot } from '../types/shot'

export interface ShotFilters {
  beanId: string | null
  minRating: number | null
}

interface HistoryFiltersProps {
  filters: ShotFilters
  onChange: (filters: ShotFilters) => void
  shotCount: number
  filteredCount: number
}

export function HistoryFilters({
  filters,
  onChange,
  shotCount,
  filteredCount,
}: HistoryFiltersProps) {
  const beans = useBeans() ?? []
  const [expanded, setExpanded] = useState(false)

  const hasActiveFilters = filters.beanId !== null || filters.minRating !== null

  function clearFilters() {
    onChange({ beanId: null, minRating: null })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className={`flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            hasActiveFilters
              ? 'bg-caramel/15 text-caramel'
              : 'bg-latte/50 text-mocha hover:bg-latte'
          }`}
        >
          <Filter size={16} />
          Filter
          {hasActiveFilters && (
            <span className="rounded-full bg-caramel px-2 py-0.5 text-xs text-white">
              {filteredCount}
            </span>
          )}
        </button>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm text-mocha hover:text-espresso"
          >
            Clear
          </button>
        )}
      </div>

      {expanded && (
        <div className="animate-[fadeIn_0.2s_ease-out] rounded-2xl bg-white/70 p-4 shadow-[0_2px_12px_rgba(44,24,16,0.08)]">
          <div className="mb-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-mocha">
              Bean
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onChange({ ...filters, beanId: null })}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  filters.beanId === null
                    ? 'bg-caramel text-white'
                    : 'bg-latte/60 text-mocha hover:bg-latte'
                }`}
              >
                All beans
              </button>
              {beans.map((bean) => (
                <button
                  key={bean.id}
                  type="button"
                  onClick={() => onChange({ ...filters, beanId: bean.id })}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    filters.beanId === bean.id
                      ? 'bg-caramel text-white'
                      : 'bg-latte/60 text-mocha hover:bg-latte'
                  }`}
                >
                  {beanLabel(bean)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-mocha">
              Min rating
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onChange({ ...filters, minRating: null })}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  filters.minRating === null
                    ? 'bg-caramel text-white'
                    : 'bg-latte/60 text-mocha hover:bg-latte'
                }`}
              >
                Any
              </button>
              {[5, 4, 3, 2, 1].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => onChange({ ...filters, minRating: rating })}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    filters.minRating === rating
                      ? 'bg-caramel text-white'
                      : 'bg-latte/60 text-mocha hover:bg-latte'
                  }`}
                >
                  {rating}+ stars
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-mocha/70">
            Showing {filteredCount} of {shotCount} shots
          </p>
        </div>
      )}
    </div>
  )
}

export function applyShotFilters(shots: Shot[], filters: ShotFilters): Shot[] {
  return shots.filter((shot) => {
    if (filters.beanId && shot.beanId !== filters.beanId) return false
    if (filters.minRating !== null && shot.rating < filters.minRating) return false
    return true
  })
}
