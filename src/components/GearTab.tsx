import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useBeans } from '../hooks/useBeans'
import { useGrinders } from '../hooks/useGrinders'
import { useMachines } from '../hooks/useMachines'
import { AddBeanSheet } from './AddBeanSheet'
import { AddGrinderSheet } from './AddGrinderSheet'
import { AddMachineSheet } from './AddMachineSheet'
import { BeanCard } from './BeanCard'
import { EmptyState } from './EmptyState'
import { GrinderCard } from './GrinderCard'
import { MachineCard } from './MachineCard'

type GearSection = 'beans' | 'grinders' | 'machines'

const SECTIONS: { id: GearSection; label: string }[] = [
  { id: 'beans', label: 'Beans' },
  { id: 'grinders', label: 'Grinders' },
  { id: 'machines', label: 'Machines' },
]

export function GearTab() {
  const beans = useBeans() ?? []
  const grinders = useGrinders() ?? []
  const machines = useMachines() ?? []
  const [section, setSection] = useState<GearSection>('beans')
  const [beanSheetOpen, setBeanSheetOpen] = useState(false)
  const [grinderSheetOpen, setGrinderSheetOpen] = useState(false)
  const [machineSheetOpen, setMachineSheetOpen] = useState(false)

  const addLabels: Record<GearSection, string> = {
    beans: 'Add bean',
    grinders: 'Add grinder',
    machines: 'Add machine',
  }

  function openAddSheet() {
    if (section === 'beans') setBeanSheetOpen(true)
    if (section === 'grinders') setGrinderSheetOpen(true)
    if (section === 'machines') setMachineSheetOpen(true)
  }

  const items = section === 'beans' ? beans : section === 'grinders' ? grinders : machines

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-espresso">Gear</h1>
          <p className="mt-1 text-sm text-mocha">Beans, grinders & machines</p>
        </div>
        <button
          type="button"
          onClick={openAddSheet}
          className="flex min-h-11 items-center gap-2 rounded-full bg-caramel px-4 py-2 text-sm font-semibold text-white shadow-md transition-transform active:scale-95"
        >
          <Plus size={16} />
          {addLabels[section]}
        </button>
      </div>

      <div className="flex gap-2 rounded-full bg-latte/50 p-1">
        {SECTIONS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`flex-1 rounded-full py-2 text-sm font-medium transition-colors ${
              section === id
                ? 'bg-white text-espresso shadow-sm'
                : 'text-mocha hover:text-espresso'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title={`No ${section} yet`}
          subtitle={`Add your first ${section === 'beans' ? 'bean' : section === 'grinders' ? 'grinder' : 'machine'} to get started`}
          action={
            <button
              type="button"
              onClick={openAddSheet}
              className="mt-4 rounded-full bg-caramel px-6 py-3 text-sm font-semibold text-white"
            >
              {addLabels[section]}
            </button>
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {section === 'beans' &&
            beans.map((bean, i) => (
              <div
                key={bean.id}
                className="animate-[fadeIn_0.3s_ease-out_both]"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <BeanCard bean={bean} />
              </div>
            ))}
          {section === 'grinders' &&
            grinders.map((grinder, i) => (
              <div
                key={grinder.id}
                className="animate-[fadeIn_0.3s_ease-out_both]"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <GrinderCard grinder={grinder} />
              </div>
            ))}
          {section === 'machines' &&
            machines.map((machine, i) => (
              <div
                key={machine.id}
                className="animate-[fadeIn_0.3s_ease-out_both]"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <MachineCard machine={machine} />
              </div>
            ))}
        </div>
      )}

      <AddBeanSheet open={beanSheetOpen} onClose={() => setBeanSheetOpen(false)} />
      <AddGrinderSheet open={grinderSheetOpen} onClose={() => setGrinderSheetOpen(false)} />
      <AddMachineSheet open={machineSheetOpen} onClose={() => setMachineSheetOpen(false)} />
    </div>
  )
}
