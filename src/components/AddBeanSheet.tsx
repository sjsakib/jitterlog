import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { COMMON_ORIGINS } from '../constants/origins'
import { addBean } from '../db'
import type { Bean, RoastLevel } from '../types/bean'
import { RoastChips } from './RoastChips'

interface AddBeanSheetProps {
  open: boolean
  onClose: () => void
  onAdded?: (bean: Bean) => void
}

export function AddBeanSheet({ open, onClose, onAdded }: AddBeanSheetProps) {
  const [origin, setOrigin] = useState('')
  const [blend, setBlend] = useState('')
  const [roastLevel, setRoastLevel] = useState<RoastLevel | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const originRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setOrigin('')
      setBlend('')
      setRoastLevel(null)
      setErrors({})
      setTimeout(() => originRef.current?.focus(), 100)
    }
  }, [open])

  if (!open) return null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!origin.trim()) nextErrors.origin = 'Origin is required'
    if (!blend.trim()) nextErrors.blend = 'Blend name is required'
    if (!roastLevel) nextErrors.roastLevel = 'Select a roast level'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSaving(true)
    try {
      const bean = await addBean({
        origin: origin.trim(),
        blend: blend.trim(),
        roastLevel: roastLevel!,
      })
      onAdded?.(bean)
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
          <h2 className="font-serif text-xl text-espresso">Add bean</h2>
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
              Origin
            </label>
            <input
              ref={originRef}
              list="origins-list"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g. Ethiopia"
              className={`w-full rounded-xl border bg-latte/40 px-4 py-3 text-espresso outline-none transition-shadow focus:ring-2 focus:ring-caramel ${
                errors.origin ? 'border-red-400' : 'border-transparent'
              }`}
            />
            <datalist id="origins-list">
              {COMMON_ORIGINS.map((o) => (
                <option key={o} value={o} />
              ))}
            </datalist>
            {errors.origin && (
              <p className="mt-1 text-xs text-red-600">{errors.origin}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
              Blend
            </label>
            <input
              value={blend}
              onChange={(e) => setBlend(e.target.value)}
              placeholder="e.g. House Blend or Single Origin"
              className={`w-full rounded-xl border bg-latte/40 px-4 py-3 text-espresso outline-none transition-shadow focus:ring-2 focus:ring-caramel ${
                errors.blend ? 'border-red-400' : 'border-transparent'
              }`}
            />
            {errors.blend && (
              <p className="mt-1 text-xs text-red-600">{errors.blend}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
              Roast level
            </label>
            <RoastChips value={roastLevel} onChange={setRoastLevel} />
            {errors.roastLevel && (
              <p className="mt-2 text-xs text-red-600">{errors.roastLevel}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-2 w-full rounded-2xl bg-gradient-to-b from-caramel to-caramel-dark py-4 font-semibold text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {saving ? 'Adding…' : 'Add to library'}
          </button>
        </form>
      </div>
    </div>
  )
}
