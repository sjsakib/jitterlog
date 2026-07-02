import { useState } from 'react'
import { Coffee } from 'lucide-react'
import { addShot } from '../db'
import { useLatestShot } from '../hooks/useShots'
import { useBean } from '../hooks/useBeans'
import { beanLabel } from '../types/bean'
import { BeanPicker } from './BeanPicker'
import { MetricInput } from './MetricInput'
import { StarDisplay, StarRating } from './StarRating'

interface LogShotFormProps {
  onSaved: () => void
}

function parsePositive(value: string): number | null {
  const n = parseFloat(value)
  if (isNaN(n) || n <= 0) return null
  return n
}

export function LogShotForm({ onSaved }: LogShotFormProps) {
  const latestShot = useLatestShot()
  const [beanId, setBeanId] = useState<string | null>(null)
  const [dose, setDose] = useState('')
  const [grind, setGrind] = useState('')
  const [time, setTime] = useState('')
  const [output, setOutput] = useState('')
  const [rating, setRating] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  const latestBean = useBean(latestShot?.beanId)

  function resetForm() {
    setDose('')
    setGrind('')
    setTime('')
    setOutput('')
    setRating(0)
    setErrors({})
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const nextErrors: Record<string, string> = {}

    if (!beanId) nextErrors.bean = 'Select a bean'
    if (!parsePositive(dose)) nextErrors.dose = 'Enter dose'
    if (!parsePositive(grind)) nextErrors.grind = 'Enter grind clicks'
    if (!parsePositive(time)) nextErrors.time = 'Enter shot time'
    if (!parsePositive(output)) nextErrors.output = 'Enter output weight'
    if (rating < 1) nextErrors.rating = 'Rate your shot'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSaving(true)
    try {
      await addShot({
        beanId: beanId!,
        doseGrams: parsePositive(dose)!,
        grindClicks: parsePositive(grind)!,
        shotTimeSec: parsePositive(time)!,
        outputGrams: parsePositive(output)!,
        rating,
      })
      resetForm()
      onSaved()
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-caramel/15 text-caramel">
          <Coffee size={24} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-espresso">My Coffee</h1>
          <p className="text-sm text-mocha">Dial in your shot</p>
        </div>
      </div>

      <BeanPicker value={beanId} onChange={setBeanId} error={errors.bean} />

      <div className="grid grid-cols-2 gap-3">
        <MetricInput
          label="Dose"
          unit="grams"
          value={dose}
          onChange={setDose}
          error={errors.dose}
        />
        <MetricInput
          label="Grind"
          unit="clicks"
          value={grind}
          onChange={setGrind}
          error={errors.grind}
        />
        <MetricInput
          label="Time"
          unit="seconds"
          value={time}
          onChange={setTime}
          error={errors.time}
        />
        <MetricInput
          label="Output"
          unit="grams"
          value={output}
          onChange={setOutput}
          error={errors.output}
        />
      </div>

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-mocha">
          How was it?
        </p>
        <StarRating value={rating} onChange={setRating} />
        {errors.rating && (
          <p className="mt-1 text-xs text-red-600">{errors.rating}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-2xl bg-gradient-to-b from-caramel to-caramel-dark py-4 text-lg font-semibold text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
      >
        {saving ? 'Logging…' : 'Pull the shot'}
      </button>

      {latestShot && latestBean && (
        <div className="rounded-full bg-latte/50 px-4 py-2 text-center text-xs text-mocha">
          Last: {latestShot.doseGrams}g · {latestShot.grindClicks} clicks ·{' '}
          {latestShot.shotTimeSec}s · {latestShot.outputGrams}g ·{' '}
          <StarDisplay rating={latestShot.rating} size={12} />
          <span className="mx-1">·</span>
          {beanLabel(latestBean)}
        </div>
      )}
    </form>
  )
}
