import type { Bean } from '../types/bean'
import { beanLabel } from '../types/bean'
import type { Grinder } from '../types/grinder'
import { grinderLabel } from '../types/grinder'
import type { Machine } from '../types/machine'
import { machineLabel } from '../types/machine'
import type { Shot } from '../types/shot'
import { formatRatio } from './ratio'
import { temperatureForMachine } from './temperature'

export function formatShotText(
  shot: Shot,
  bean: Bean | undefined,
  grinder: Grinder | undefined,
  machine: Machine | undefined,
): string {
  const lines: string[] = ['Espresso shot', '']

  lines.push(`Bean: ${bean ? beanLabel(bean) : 'Unknown'}`)
  if (bean) lines.push(`Roast: ${bean.roastLevel}`)
  lines.push(
    `Date: ${new Date(shot.createdAt).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })}`,
  )
  lines.push(`Rating: ${shot.rating}/5`)
  lines.push('')

  lines.push(`Dose: ${shot.doseGrams}g`)
  lines.push(`Grind: ${shot.grindClicks}`)
  lines.push(`Time: ${shot.shotTimeSec}s`)
  lines.push(`Output: ${shot.outputGrams}g`)
  const ratio = formatRatio(shot.doseGrams, shot.outputGrams)
  if (ratio) lines.push(`Ratio: ${ratio}`)

  const tempLabel = temperatureForMachine(machine, shot.temperature)
  if (grinder || machine || tempLabel) {
    lines.push('')
    if (grinder) lines.push(`Grinder: ${grinderLabel(grinder)}`)
    if (machine) lines.push(`Machine: ${machineLabel(machine)}`)
    if (tempLabel) lines.push(`Temperature: ${tempLabel}`)
  }

  if (shot.notes?.trim()) {
    lines.push('')
    lines.push(`Notes: ${shot.notes.trim()}`)
  }

  return lines.join('\n')
}
