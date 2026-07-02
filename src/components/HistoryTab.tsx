import { useShots } from '../hooks/useShots'
import { EmptyState } from './EmptyState'
import { ShotCard } from './ShotCard'

export function HistoryTab() {
  const shots = useShots() ?? []

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl text-espresso">History</h1>
        <p className="mt-1 text-sm text-mocha">Your pulled shots</p>
      </div>

      {shots.length === 0 ? (
        <EmptyState
          title="No shots yet"
          subtitle="Pull your first shot and log it here"
        />
      ) : (
        <div className="flex flex-col gap-3">
          {shots.map((shot, i) => (
            <ShotCard key={shot.id} shot={shot} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
