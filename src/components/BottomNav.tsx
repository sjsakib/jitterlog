import { Clock, Coffee } from 'lucide-react'
import { CoffeeBeanIcon } from './icons/CoffeeBeanIcon'

export type Tab = 'log' | 'beans' | 'history'

interface BottomNavProps {
  active: Tab
  onChange: (tab: Tab) => void
}

function TabIcon({
  tab,
  active,
}: {
  tab: Tab
  active: boolean
}) {
  const strokeWidth = active ? 2.5 : 2

  if (tab === 'beans') {
    return <CoffeeBeanIcon size={18} strokeWidth={strokeWidth} />
  }
  if (tab === 'history') {
    return <Clock size={18} strokeWidth={strokeWidth} />
  }
  return <Coffee size={18} strokeWidth={strokeWidth} />
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'log', label: 'Log' },
  { id: 'beans', label: 'Beans' },
  { id: 'history', label: 'History' },
]

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2">
      <div className="flex items-center gap-1 rounded-full border border-white/40 bg-white/70 px-2 py-2 shadow-lg backdrop-blur-xl">
        {TABS.map(({ id, label }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`flex min-h-11 min-w-[72px] flex-col items-center justify-center gap-0.5 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                isActive
                  ? 'bg-caramel text-white shadow-md'
                  : 'text-mocha hover:bg-latte/50'
              }`}
            >
              <TabIcon tab={id} active={isActive} />
              {label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
