import { useState } from 'react'
import { Copy, Droplets, Pencil, Ratio, Settings2, Thermometer, Timer, Trash2, Weight } from 'lucide-react'
import { deleteShot } from '../db'
import { useBean } from '../hooks/useBeans'
import { useGrinder } from '../hooks/useGrinders'
import { useMachine } from '../hooks/useMachines'
import { beanLabel } from '../types/bean'
import { grinderLabel } from '../types/grinder'
import { machineLabel } from '../types/machine'
import type { Shot } from '../types/shot'
import { formatShotText } from '../lib/formatShotText'
import { formatRatio } from '../lib/ratio'
import { temperatureForMachine } from '../lib/temperature'
import { EditShotSheet } from './EditShotSheet'
import { RoastChip } from './RoastChip'
import { StarDisplay } from './StarRating'

interface ShotCardProps {
  shot: Shot
  index: number
  onEdited?: () => void
  onCopied?: () => void
}

const RATING_COLORS = [
  '#9CA3AF',
  '#B8A088',
  '#C4A070',
  '#C4793A',
  '#A8652E',
]

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString()
}

export function ShotCard({ shot, index, onEdited, onCopied }: ShotCardProps) {
  const bean = useBean(shot.beanId)
  const grinder = useGrinder(shot.grinderId)
  const machine = useMachine(shot.machineId)
  const [confirming, setConfirming] = useState(false)
  const [editing, setEditing] = useState(false)
  const accentColor = RATING_COLORS[shot.rating - 1] ?? RATING_COLORS[0]
  const ratio = formatRatio(shot.doseGrams, shot.outputGrams)
  const tempLabel = temperatureForMachine(machine, shot.temperature)

  async function handleCopy() {
    const text = formatShotText(shot, bean, grinder, machine)
    await navigator.clipboard.writeText(text)
    onCopied?.()
  }

  async function handleDelete() {
    await deleteShot(shot.id)
    setConfirming(false)
  }

  return (
    <>
      <div
        className="animate-[fadeIn_0.3s_ease-out_both] overflow-hidden rounded-2xl bg-white/70 shadow-[0_2px_12px_rgba(44,24,16,0.08)] transition-transform hover:-translate-y-0.5"
        style={{ animationDelay: `${index * 50}ms` }}
      >
        <div className="flex">
          <div
            className="w-1 shrink-0"
            style={{ backgroundColor: accentColor }}
          />
          <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                {bean ? (
                  <>
                    <p className="font-serif text-base text-espresso">
                      {beanLabel(bean)}
                    </p>
                    <div className="mt-1">
                      <RoastChip level={bean.roastLevel} />
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-mocha">Unknown bean</p>
                )}
                <p className="mt-1 text-xs text-mocha/70">
                  {formatRelativeTime(shot.createdAt)}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StarDisplay rating={shot.rating} />
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="flex min-h-9 min-w-9 items-center justify-center rounded-full text-mocha/50 hover:bg-latte/50 hover:text-mocha"
                    aria-label="Copy shot details"
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="flex min-h-9 min-w-9 items-center justify-center rounded-full text-mocha/50 hover:bg-latte/50 hover:text-mocha"
                    aria-label="Edit shot"
                  >
                    <Pencil size={16} />
                  </button>
                  {!confirming ? (
                    <button
                      type="button"
                      onClick={() => setConfirming(true)}
                      className="flex min-h-9 min-w-9 items-center justify-center rounded-full text-mocha/50 hover:bg-latte/50 hover:text-mocha"
                      aria-label="Delete shot"
                    >
                      <Trash2 size={16} />
                    </button>
                  ) : (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={handleDelete}
                        className="rounded-full bg-red-500 px-2.5 py-1 text-xs text-white"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirming(false)}
                        className="rounded-full bg-latte px-2.5 py-1 text-xs text-mocha"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {[
                { icon: Weight, value: `${shot.doseGrams}g`, label: 'Dose' },
                { icon: Settings2, value: shot.grindClicks, label: 'Grind' },
                { icon: Timer, value: `${shot.shotTimeSec}s`, label: 'Time' },
                { icon: Droplets, value: `${shot.outputGrams}g`, label: 'Out' },
                { icon: Ratio, value: ratio ?? '—', label: 'Ratio' },
              ].map(({ icon: Icon, value, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center rounded-xl bg-latte/40 py-2"
                >
                  <Icon size={14} className="mb-1 text-mocha/60" />
                  <span className="text-sm font-semibold text-espresso">{value}</span>
                  <span className="text-[10px] uppercase tracking-wide text-mocha/60">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {(grinder || machine || tempLabel) && (
              <div className="flex flex-wrap gap-2 text-xs text-mocha">
                {grinder && (
                  <span className="rounded-full bg-latte/50 px-2.5 py-1">
                    {grinderLabel(grinder)}
                  </span>
                )}
                {machine && (
                  <span className="rounded-full bg-latte/50 px-2.5 py-1">
                    {machineLabel(machine)}
                  </span>
                )}
                {tempLabel && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-latte/50 px-2.5 py-1">
                    <Thermometer size={12} />
                    {tempLabel}
                  </span>
                )}
              </div>
            )}

            {shot.notes && (
              <p className="rounded-xl bg-latte/30 px-3 py-2 text-sm text-mocha">
                {shot.notes}
              </p>
            )}
          </div>
        </div>
      </div>

      <EditShotSheet
        shot={editing ? shot : null}
        onClose={() => setEditing(false)}
        onSaved={onEdited}
      />
    </>
  )
}
