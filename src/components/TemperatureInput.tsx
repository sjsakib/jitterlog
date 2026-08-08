import type { Machine } from '../types/machine'
import { TEMPERATURE_PRESETS } from '../lib/temperature'

interface TemperatureInputProps {
  machine: Machine | undefined
  value: string
  onChange: (value: string) => void
}

const PRESET_LABELS: Record<(typeof TEMPERATURE_PRESETS)[number], string> = {
  low: 'Low',
  med: 'Med',
  high: 'High',
}

export function TemperatureInput({ machine, value, onChange }: TemperatureInputProps) {
  if (!machine) {
    return (
      <div>
        <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
          Temperature <span className="normal-case text-mocha/60">(optional)</span>
        </label>
        <p className="rounded-xl bg-latte/30 px-4 py-3 text-sm text-mocha/70">
          Select a machine to log temperature
        </p>
      </div>
    )
  }

  if (machine.temperatureMode === 'preset') {
    return (
      <div>
        <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
          Temperature <span className="normal-case text-mocha/60">(optional)</span>
        </label>
        <div className="flex gap-2">
          {TEMPERATURE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(value === preset ? '' : preset)}
              className={`flex-1 rounded-xl py-3 text-sm font-medium transition-colors ${
                value === preset
                  ? 'bg-caramel text-white'
                  : 'bg-latte/60 text-mocha hover:bg-latte'
              }`}
            >
              {PRESET_LABELS[preset]}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-mocha">
        Temperature <span className="normal-case text-mocha/60">(optional)</span>
      </label>
      <div className="flex items-center gap-2 rounded-xl bg-latte/40 px-4 py-3 focus-within:ring-2 focus-within:ring-caramel">
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. 93"
          className="w-full bg-transparent text-espresso outline-none placeholder:text-mocha/40"
        />
        <span className="shrink-0 text-sm text-mocha">°C</span>
      </div>
    </div>
  )
}
