import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { getEquipmentSettings, setEquipmentSettings } from '../lib/settings'
import type { EquipmentSettings } from '../types/settings'

interface EquipmentSettingsSheetProps {
  open: boolean
  onClose: () => void
}

export function EquipmentSettingsSheet({ open, onClose }: EquipmentSettingsSheetProps) {
  const [settings, setSettings] = useState<EquipmentSettings>(getEquipmentSettings())
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setSettings(getEquipmentSettings())
  }, [open])

  if (!open) return null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      setEquipmentSettings(settings)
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
          <h2 className="font-serif text-xl text-espresso">Equipment</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-mocha hover:bg-latte/50"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-5 text-sm text-mocha">
          Defaults for new shots. You can override these per shot when logging.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {[
            { key: 'grinder' as const, label: 'Grinder', placeholder: 'e.g. Niche Zero' },
            { key: 'machine' as const, label: 'Machine', placeholder: 'e.g. La Marzocco Linea Mini' },
            { key: 'temperatureCelsius' as const, label: 'Temperature', placeholder: 'e.g. 93' },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
                {label}
              </label>
              <input
                value={settings[key]}
                onChange={(e) => setSettings((prev) => ({ ...prev, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full rounded-xl border border-transparent bg-latte/40 px-4 py-3 text-espresso outline-none transition-shadow focus:ring-2 focus:ring-caramel"
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={saving}
            className="mt-2 w-full rounded-2xl bg-gradient-to-b from-caramel to-caramel-dark py-4 font-semibold text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save defaults'}
          </button>
        </form>
      </div>
    </div>
  )
}
