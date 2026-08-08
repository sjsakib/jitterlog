import { useMemo, useState } from 'react'
import { useShots } from '../hooks/useShots'
import { EmptyState } from './EmptyState'
import { applyShotFilters, HistoryFilters, type ShotFilters } from './HistoryFilters'
import { ShotCard } from './ShotCard'

interface HistoryTabProps {
  onEdited?: () => void
  onCopied?: () => void
}

export function HistoryTab({ onEdited, onCopied }: HistoryTabProps) {
  const shots = useShots() ?? []
  const [filters, setFilters] = useState<ShotFilters>({
    beanId: null,
    minRating: null,
  })

  const filteredShots = useMemo(
    () => applyShotFilters(shots, filters),
    [shots, filters],
  )

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl text-espresso">History</h1>
        <p className="mt-1 text-sm text-mocha">Your pulled shots</p>
      </div>

      {shots.length > 0 && (
        <HistoryFilters
          filters={filters}
          onChange={setFilters}
          shotCount={shots.length}
          filteredCount={filteredShots.length}
        />
      )}

      {shots.length === 0 ? (
        <EmptyState
          title="No shots yet"
          subtitle="Pull your first shot and log it here"
        />
      ) : filteredShots.length === 0 ? (
        <EmptyState
          title="No matching shots"
          subtitle="Try adjusting your filters"
        />
      ) : (
        <div className="flex flex-col gap-3">
          {filteredShots.map((shot, i) => (
            <ShotCard
              key={shot.id}
              shot={shot}
              index={i}
              onEdited={onEdited}
              onCopied={onCopied}
            />
          ))}
        </div>
      )}
    </div>
  )
}
