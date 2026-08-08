import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { updateShot } from '../db'
import { useMachine } from '../hooks/useMachines'
import { formatRatio } from '../lib/ratio'
import type { Shot } from '../types/shot'
import { BeanPicker } from './BeanPicker'
import { GrinderPicker } from './GrinderPicker'
import { MachinePicker } from './MachinePicker'
import { MetricInput } from './MetricInput'
import { StarRating } from './StarRating'
import { TemperatureInput } from './TemperatureInput'

interface EditShotSheetProps {
  shot: Shot | null
  onClose: () => void
  onSaved?: () => void
}

function parsePositive(value: string): number | null {
  const n = parseFloat(value)
  if (isNaN(n) || n <= 0) return null
  return n
}

export function EditShotSheet({ shot, onClose, onSaved }: EditShotSheetProps) {
  const [beanId, setBeanId] = useState<string | null>(null)
  const [grinderId, setGrinderId] = useState<string | null>(null)
  const [machineId, setMachineId] = useState<string | null>(null)
  const [temperature, setTemperature] = useState('')
  const [dose, setDose] = useState('')
  const [grind, setGrind] = useState('')
  const [time, setTime] = useState('')
  const [output, setOutput] = useState('')
  const [rating, setRating] = useState(0)
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  const selectedMachine = useMachine(machineId ?? undefined)

  useEffect(() => {
    if (!shot) return
    setBeanId(shot.beanId)
    setGrinderId(shot.grinderId ?? null)
    setMachineId(shot.machineId ?? null)
    setTemperature(shot.temperature ?? '')
    setDose(String(shot.doseGrams))
    setGrind(String(shot.grindClicks))
    setTime(String(shot.shotTimeSec))
    setOutput(String(shot.outputGrams))
    setRating(shot.rating)
    setNotes(shot.notes ?? '')
    setErrors({})
  }, [shot])

  if (!shot) return null

  const doseNum = parsePositive(dose)
  const outputNum = parsePositive(output)
  const ratio = doseNum && outputNum ? formatRatio(doseNum, outputNum) : null

  function handleMachineChange(id: string | null) {
    setMachineId(id)
    if (id !== shot?.machineId) setTemperature('')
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

    const tempValue = temperature.trim()
    let normalizedTemp: string | undefined
    if (tempValue) {
      if (selectedMachine?.temperatureMode === 'preset') {
        normalizedTemp = tempValue
      } else {
        const celsius = parsePositive(tempValue)
        if (!celsius) {
          nextErrors.temperature = 'Enter a valid temperature'
          setErrors(nextErrors)
          return
        }
        normalizedTemp = String(celsius)
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSaving(true)
    try {
      await updateShot(shot!.id, {
        beanId: beanId!,
        doseGrams: parsePositive(dose)!,
        grindClicks: parsePositive(grind)!,
        shotTimeSec: parsePositive(time)!,
        outputGrams: parsePositive(output)!,
        rating,
        notes: notes.trim() || undefined,
        grinderId: grinderId ?? undefined,
        machineId: machineId ?? undefined,
        temperature: normalizedTemp,
      })
      onSaved?.()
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
      <div className="relative z-10 max-h-[90vh] w-full max-w-[480px] animate-[slideUp_0.25s_ease-out] overflow-y-auto rounded-t-3xl bg-crema px-6 pb-8 pt-4 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-serif text-xl text-espresso">Edit shot</h2>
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
          <BeanPicker value={beanId} onChange={setBeanId} error={errors.bean} />
          <GrinderPicker value={grinderId} onChange={setGrinderId} />
          <MachinePicker value={machineId} onChange={handleMachineChange} />
          <TemperatureInput
            machine={selectedMachine}
            value={temperature}
            onChange={setTemperature}
          />
          {errors.temperature && (
            <p className="-mt-3 text-xs text-red-600">{errors.temperature}</p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <MetricInput label="Dose" unit="grams" value={dose} onChange={setDose} error={errors.dose} />
            <MetricInput label="Grind" unit="clicks" value={grind} onChange={setGrind} error={errors.grind} />
            <MetricInput label="Time" unit="seconds" value={time} onChange={setTime} error={errors.time} />
            <MetricInput label="Output" unit="grams" value={output} onChange={setOutput} error={errors.output} />
          </div>

          {ratio && (
            <p className="text-center text-sm font-medium text-caramel">
              Ratio: {ratio}
            </p>
          )}

          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Tasting notes, adjustments…"
              className="w-full resize-none rounded-xl border border-transparent bg-latte/40 px-4 py-3 text-sm text-espresso outline-none focus:ring-2 focus:ring-caramel"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-mocha">
              Rating
            </p>
            <StarRating value={rating} onChange={setRating} />
            {errors.rating && (
              <p className="mt-1 text-xs text-red-600">{errors.rating}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-2xl bg-gradient-to-b from-caramel to-caramel-dark py-4 font-semibold text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  )
}
