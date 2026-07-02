interface MetricInputProps {
  label: string
  unit: string
  value: string
  onChange: (value: string) => void
  error?: string
}

export function MetricInput({ label, unit, value, onChange, error }: MetricInputProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium uppercase tracking-wider text-mocha">
        {label}
      </label>
      <div
        className={`flex flex-col items-center rounded-2xl bg-latte/60 px-4 py-4 transition-shadow ${
          error ? 'ring-2 ring-red-400' : 'focus-within:ring-2 focus-within:ring-caramel'
        }`}
      >
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="—"
          className="w-full bg-transparent text-center font-sans text-3xl font-semibold text-espresso outline-none placeholder:text-mocha/40"
        />
        <span className="mt-1 text-xs text-mocha">{unit}</span>
      </div>
      {error && <p className="text-center text-xs text-red-600">{error}</p>}
    </div>
  )
}
