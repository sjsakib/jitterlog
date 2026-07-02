import type { RoastLevel } from '../types/bean'

const ROAST_STYLES: Record<RoastLevel, string> = {
  Light: 'bg-[#E8DCC8] text-[#5C4A32] border-[#D4C4A8]',
  'Medium-Light': 'bg-[#D9C4A0] text-[#4A3828] border-[#C4A880]',
  Medium: 'bg-[#C4A070] text-[#3D2818] border-[#A88550]',
  'Medium-Dark': 'bg-[#8B5A2B] text-[#F5EDE3] border-[#6B4226]',
  Dark: 'bg-[#3D2818] text-[#F5EDE3] border-[#2C1810]',
}

interface RoastChipProps {
  level: RoastLevel
  size?: 'sm' | 'md'
}

export function RoastChip({ level, size = 'sm' }: RoastChipProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${ROAST_STYLES[level]} ${
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      }`}
    >
      {level}
    </span>
  )
}
