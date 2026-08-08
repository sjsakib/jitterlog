import type { Machine, TemperatureMode } from '../types/machine'

export const TEMPERATURE_PRESETS = ['low', 'med', 'high'] as const
export type TemperaturePreset = (typeof TEMPERATURE_PRESETS)[number]

const PRESET_LABELS: Record<TemperaturePreset, string> = {
  low: 'Low',
  med: 'Med',
  high: 'High',
}

export function isTemperaturePreset(value: string): value is TemperaturePreset {
  return (TEMPERATURE_PRESETS as readonly string[]).includes(value)
}

export function formatTemperature(
  temperature: string | undefined,
  mode?: TemperatureMode,
): string | null {
  if (!temperature) return null
  if (mode === 'preset' || isTemperaturePreset(temperature)) {
    return PRESET_LABELS[temperature as TemperaturePreset] ?? temperature
  }
  const n = parseFloat(temperature)
  if (!isNaN(n)) return `${n}°C`
  return temperature
}

export function temperatureForMachine(
  machine: Machine | undefined,
  temperature: string | undefined,
): string | null {
  return formatTemperature(temperature, machine?.temperatureMode)
}
