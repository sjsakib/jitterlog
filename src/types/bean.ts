export const ROAST_LEVELS = [
  'Light',
  'Medium-Light',
  'Medium',
  'Medium-Dark',
  'Dark',
] as const

export type RoastLevel = (typeof ROAST_LEVELS)[number]

export interface Bean {
  id: string
  origin: string
  blend: string
  roastLevel: RoastLevel
  createdAt: string
}

export function beanLabel(bean: Bean): string {
  return `${bean.origin} · ${bean.blend}`
}
