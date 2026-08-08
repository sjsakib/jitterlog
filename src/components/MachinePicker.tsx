import { useEffect, useState } from 'react'
import { ChevronDown, Plus } from 'lucide-react'
import { getLastMachineId } from '../db'
import { useMachines } from '../hooks/useMachines'
import { machineLabel, type Machine } from '../types/machine'
import { AddMachineSheet } from './AddMachineSheet'

interface MachinePickerProps {
  value: string | null
  onChange: (machineId: string | null) => void
  optional?: boolean
}

export function MachinePicker({ value, onChange, optional = true }: MachinePickerProps) {
  const machines = useMachines() ?? []
  const [sheetOpen, setSheetOpen] = useState(false)

  useEffect(() => {
    if (!value && machines.length > 0) {
      const lastId = getLastMachineId()
      const lastMachine = lastId ? machines.find((m) => m.id === lastId) : undefined
      onChange((lastMachine ?? machines[0]).id)
    }
  }, [machines, value, onChange])

  function handleAdded(machine: Machine) {
    onChange(machine.id)
  }

  if (machines.length === 0) {
    return (
      <>
        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
            Machine {optional && <span className="normal-case text-mocha/60">(optional)</span>}
          </label>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="flex w-full min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-caramel/50 bg-latte/30 py-3 text-caramel transition-colors hover:bg-latte/50"
          >
            <Plus size={18} />
            Add your first machine
          </button>
        </div>
        <AddMachineSheet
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
          Machine {optional && <span className="normal-case text-mocha/60">(optional)</span>}
        </label>
        <div className="relative">
          <select
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value || null)}
            className="w-full appearance-none rounded-2xl bg-latte/60 py-3.5 pl-4 pr-10 font-medium text-espresso outline-none transition-shadow focus:ring-2 focus:ring-caramel"
          >
            {optional && <option value="">None</option>}
            {machines.map((machine) => (
              <option key={machine.id} value={machine.id}>
                {machineLabel(machine)}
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
          + Add machine
        </button>
      </div>
      <AddMachineSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onAdded={handleAdded}
      />
    </>
  )
}
