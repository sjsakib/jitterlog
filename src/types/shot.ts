export interface Shot {
  id: string
  beanId: string
  createdAt: string
  doseGrams: number
  grindClicks: number
  shotTimeSec: number
  outputGrams: number
  rating: number
  notes?: string
  grinder?: string
  machine?: string
  temperatureCelsius?: number
}
