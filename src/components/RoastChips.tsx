import { ROAST_LEVELS, type RoastLevel } from '../types/bean'

interface RoastChipsProps {
  value: RoastLevel | null
  onChange: (level: RoastLevel) => void
}

const CHIP_COLORS: Record<RoastLevel, { bg: string; active: string }> = {
  Light: { bg: 'bg-[#E8DCC8]', active: 'ring-[#C4A880]' },
  'Medium-Light': { bg: 'bg-[#D9C4A0]', active: 'ring-[#A88550]' },
  Medium: { bg: 'bg-[#C4A070]', active: 'ring-[#8B5A2B]' },
  'Medium-Dark': { bg: 'bg-[#8B5A2B]', active: 'ring-[#6B4226]' },
  Dark: { bg: 'bg-[#3D2818]', active: 'ring-caramel' },
}

export function RoastChips({ value, onChange }: RoastChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {ROAST_LEVELS.map((level) => {
        const selected = value === level
        const colors = CHIP_COLORS[level]
        const isDark = level === 'Medium-Dark' || level === 'Dark'

        return (
          <button
            key={level}
            type="button"
            onClick={() => onChange(level)}
            className={`min-h-11 rounded-full px-3 py-2 text-sm font-medium transition-all active:scale-95 ${colors.bg} ${
              isDark ? 'text-crema' : 'text-espresso'
            } ${
              selected
                ? `ring-2 ring-offset-2 ring-offset-crema ${colors.active} scale-105`
                : 'opacity-80 hover:opacity-100'
            }`}
          >
            {level}
          </button>
        )
      })}
    </div>
  )
}
