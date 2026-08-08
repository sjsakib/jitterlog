export const TEMPERATURE_MODES = ['celsius', 'preset'] as const
export type TemperatureMode = (typeof TEMPERATURE_MODES)[number]

export interface Machine {
  id: string
  name: string
  brand?: string
  temperatureMode: TemperatureMode
  createdAt: string
}

export function machineLabel(machine: Machine): string {
  return machine.brand ? `${machine.brand} ${machine.name}` : machine.name
}

export function temperatureModeLabel(mode: TemperatureMode): string {
  return mode === 'celsius' ? 'Degrees (°C)' : 'Low / Med / High'
}
