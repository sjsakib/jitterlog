import { Bean, Clock, Coffee } from 'lucide-react'

export type Tab = 'log' | 'beans' | 'history'

interface BottomNavProps {
  active: Tab
  onChange: (tab: Tab) => void
}

const TABS: { id: Tab; label: string; icon: typeof Coffee }[] = [
  { id: 'log', label: 'Log', icon: Coffee },
  { id: 'beans', label: 'Beans', icon: Bean },
  { id: 'history', label: 'History', icon: Clock },
]

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2">
      <div className="flex items-center gap-1 rounded-full border border-white/40 bg-white/70 px-2 py-2 shadow-lg backdrop-blur-xl">
        {TABS.map(({ id, label, icon: Icon }) => {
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
              <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
              {label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
