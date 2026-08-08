import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { addMachine } from '../db'
import { TEMPERATURE_MODES, temperatureModeLabel, type Machine, type TemperatureMode } from '../types/machine'

interface AddMachineSheetProps {
  open: boolean
  onClose: () => void
  onAdded?: (machine: Machine) => void
}

export function AddMachineSheet({ open, onClose, onAdded }: AddMachineSheetProps) {
  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [temperatureMode, setTemperatureMode] = useState<TemperatureMode>('celsius')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setName('')
      setBrand('')
      setTemperatureMode('celsius')
      setErrors({})
      setTimeout(() => nameRef.current?.focus(), 100)
    }
  }, [open])

  if (!open) return null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!name.trim()) nextErrors.name = 'Name is required'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSaving(true)
    try {
      const machine = await addMachine({
        name: name.trim(),
        brand: brand.trim() || undefined,
        temperatureMode,
      })
      onAdded?.(machine)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        className="absolute inset-0 bg-espresso/40 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close"
      />
      <div className="relative z-10 w-full max-w-[480px] animate-[slideUp_0.25s_ease-out] rounded-t-3xl bg-crema px-6 pb-8 pt-4 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-serif text-xl text-espresso">Add machine</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-mocha hover:bg-latte/50"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
              Name
            </label>
            <input
              ref={nameRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Linea Mini"
              className={`w-full rounded-xl border bg-latte/40 px-4 py-3 text-espresso outline-none transition-shadow focus:ring-2 focus:ring-caramel ${
                errors.name ? 'border-red-400' : 'border-transparent'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
              Brand <span className="normal-case text-mocha/60">(optional)</span>
            </label>
            <input
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. La Marzocco"
              className="w-full rounded-xl border border-transparent bg-latte/40 px-4 py-3 text-espresso outline-none transition-shadow focus:ring-2 focus:ring-caramel"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
              Temperature control
            </label>
            <div className="flex flex-wrap gap-2">
              {TEMPERATURE_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTemperatureMode(mode)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    temperatureMode === mode
                      ? 'bg-caramel text-white'
                      : 'bg-latte/60 text-mocha hover:bg-latte'
                  }`}
                >
                  {temperatureModeLabel(mode)}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-mocha/70">
              {temperatureMode === 'celsius'
                ? 'Log shots with a specific temperature in °C.'
                : 'Log shots with Low, Med, or High heat settings.'}
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-2 w-full rounded-2xl bg-gradient-to-b from-caramel to-caramel-dark py-4 font-semibold text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {saving ? 'Adding…' : 'Add machine'}
          </button>
        </form>
      </div>
    </div>
  )
}
